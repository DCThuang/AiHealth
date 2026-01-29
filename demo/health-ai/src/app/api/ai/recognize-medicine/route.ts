import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

// 药品识别 API - 通过图片或药品名称识别药品信息
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const formData = await request.formData();
    const image = formData.get('image') as File | null;
    const medicineName = formData.get('medicineName') as string | null;
    
    const apiKey = process.env.DEEPSEEK_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ error: 'AI服务未配置' }, { status: 500 });
    }
    
    let prompt = '';
    let messages: any[] = [];
    
    if (image) {
      // 图片识别模式
      const bytes = await image.arrayBuffer();
      const base64 = Buffer.from(bytes).toString('base64');
      const mimeType = image.type || 'image/jpeg';
      
      prompt = `请分析这张药品图片，识别以下信息并以JSON格式返回：
{
  "name": "药品名称（通用名）",
  "brand": "品牌名（如果可见）",
  "specification": "规格（如500mg/片）",
  "dosagePerUnit": 药片/胶囊的单位剂量数值（仅数字，如500）,
  "unit": "单位（mg、g、ml等）",
  "form": "剂型（片剂、胶囊、口服液等）",
  "manufacturer": "生产厂家（如果可见）",
  "usage": "常见用法用量建议",
  "indications": ["适应症1", "适应症2"],
  "sideEffects": ["常见副作用1", "常见副作用2"],
  "contraindications": ["禁忌1", "禁忌2"],
  "confidence": 置信度0-100
}

如果某些信息无法识别，可以设为null。请确保返回有效的JSON格式。`;

      messages = [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } }
          ]
        }
      ];
    } else if (medicineName) {
      // 药品名称搜索模式
      prompt = `请根据药品名称"${medicineName}"，提供以下信息并以JSON格式返回：
{
  "name": "药品通用名",
  "brand": "常见品牌名",
  "specification": "常见规格（如500mg/片）",
  "dosagePerUnit": 常见单位剂量数值（仅数字，如500）,
  "unit": "单位（mg、g、ml等）",
  "form": "剂型（片剂、胶囊、口服液等）",
  "commonDosages": ["常见规格1", "常见规格2"],
  "usage": "标准用法用量",
  "indications": ["适应症1", "适应症2"],
  "sideEffects": ["常见副作用1", "常见副作用2"],
  "contraindications": ["禁忌1", "禁忌2"],
  "interactions": ["药物相互作用1", "药物相互作用2"],
  "foodInteractions": ["食物相互作用"],
  "confidence": 置信度0-100
}

请确保返回有效的JSON格式。如果找不到该药品，返回 {"error": "未找到该药品", "suggestions": ["可能的药品1", "可能的药品2"]}`;

      messages = [
        { role: 'user', content: prompt }
      ];
    } else {
      return NextResponse.json({ error: '请提供药品图片或名称' }, { status: 400 });
    }
    
    // 调用 AI API
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: image ? 'deepseek-vision' : 'deepseek-chat',
        messages,
        max_tokens: 1500,
        temperature: 0.3,
      }),
    });
    
    if (!response.ok) {
      // 如果视觉模型不可用，尝试使用文字模型
      if (image) {
        // 退回到文字提示模式
        const textResponse = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [{
              role: 'user',
              content: '用户上传了药品图片但视觉识别不可用。请告诉用户可以手动输入药品名称来搜索药品信息。返回JSON格式: {"error": "图片识别暂不可用", "suggestion": "请输入药品名称搜索"}'
            }],
            max_tokens: 200,
          }),
        });
        
        if (textResponse.ok) {
          const textData = await textResponse.json();
          return NextResponse.json({ 
            error: '图片识别暂不可用，请输入药品名称搜索',
            suggestion: '您可以输入药品名称（如"阿莫西林"）来搜索药品信息'
          });
        }
      }
      throw new Error('AI服务调用失败');
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // 解析 JSON
    try {
      // 尝试提取 JSON
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const medicineInfo = JSON.parse(jsonMatch[0]);
        return NextResponse.json({ success: true, medicine: medicineInfo });
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
    }
    
    // 如果无法解析，返回原始内容
    return NextResponse.json({ 
      success: true, 
      medicine: { rawResponse: content },
      message: 'AI返回的信息格式不标准，请检查'
    });
    
  } catch (error) {
    console.error('Medicine recognition error:', error);
    return NextResponse.json({ error: '药品识别失败，请稍后重试' }, { status: 500 });
  }
}

