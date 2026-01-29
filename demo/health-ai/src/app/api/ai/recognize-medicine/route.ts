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
      // 图片识别模式 - Deepseek 不支持视觉模型，提示用户手动输入
      // 可以考虑用 OCR 服务提取文字后再用 AI 分析
      return NextResponse.json({ 
        error: '图片识别功能开发中',
        suggestion: '请输入药品名称搜索药品信息',
        tip: '您可以查看药品包装上的名称，然后输入搜索'
      }, { status: 200 });
    } else if (medicineName) {
      // 药品名称搜索模式
      prompt = `你是一个专业的药剂师助手。请根据药品名称"${medicineName}"，提供详细的药品信息。

请以JSON格式返回，不要包含任何其他文字说明，只返回JSON：
{
  "name": "药品通用名",
  "brand": "常见品牌名（如芬必得、泰诺等）",
  "specification": "常见规格（如500mg/片）",
  "dosagePerUnit": 500,
  "unit": "mg",
  "form": "剂型（片剂、胶囊、口服液等）",
  "commonDosages": ["规格1", "规格2"],
  "usage": "标准用法用量，如每次1-2片，每日3次",
  "indications": ["适应症1", "适应症2"],
  "sideEffects": ["常见副作用1", "常见副作用2"],
  "contraindications": ["禁忌1", "禁忌2"],
  "interactions": ["药物相互作用1"],
  "foodInteractions": ["食物相互作用"],
  "confidence": 90
}

注意：dosagePerUnit 必须是数字类型，不要加引号。如果是复方制剂或找不到确切剂量，可以设为0。`;

      messages = [
        { 
          role: 'system', 
          content: '你是一个专业的药剂师助手，帮助用户了解药品信息。请始终以JSON格式返回信息，不要包含markdown代码块标记。' 
        },
        { role: 'user', content: prompt }
      ];
    } else {
      return NextResponse.json({ error: '请提供药品图片或名称' }, { status: 400 });
    }
    
    console.log('Calling Deepseek API for medicine:', medicineName);
    
    // 调用 AI API
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        max_tokens: 1500,
        temperature: 0.3,
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Deepseek API error:', response.status, errorText);
      
      // 根据错误码返回更具体的错误信息
      if (response.status === 401) {
        return NextResponse.json({ error: 'API密钥无效，请检查配置' }, { status: 500 });
      } else if (response.status === 429) {
        return NextResponse.json({ error: '请求过于频繁，请稍后再试' }, { status: 429 });
      } else if (response.status === 400) {
        return NextResponse.json({ error: '请求参数错误' }, { status: 400 });
      }
      
      return NextResponse.json({ error: `AI服务暂时不可用 (${response.status})` }, { status: 500 });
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

