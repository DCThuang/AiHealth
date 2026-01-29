import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { callVisionAI, getAIConfig } from '@/lib/ai-service';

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
    
    if (image) {
      // ==========================================
      // 图片识别模式 - 使用视觉 AI
      // ==========================================
      const aiConfig = getAIConfig();
      
      if (!aiConfig.vision) {
        return NextResponse.json({ 
          error: '视觉AI服务未配置',
          suggestion: '请在 .env.local 中配置 DASHSCOPE_API_KEY（阿里云通义千问视觉）',
          tip: '申请地址: https://dashscope.console.aliyun.com/'
        }, { status: 200 });
      }
      
      const bytes = await image.arrayBuffer();
      const base64 = Buffer.from(bytes).toString('base64');
      const mimeType = image.type || 'image/jpeg';
      
      console.log('Processing medicine image, size:', bytes.byteLength, 'type:', mimeType);
      console.log('Using vision provider:', aiConfig.vision.provider);
      
      const imagePrompt = `请仔细分析这张药品图片，识别药品包装上的所有文字信息。

请严格以JSON格式返回，不要包含任何其他文字说明，不要使用markdown代码块，只返回纯JSON：
{
  "name": "药品名称（从包装上识别的通用名或商品名）",
  "brand": "品牌名（如果可见）",
  "specification": "规格（如500mg/片，从包装上识别）",
  "dosagePerUnit": 500,
  "unit": "mg",
  "form": "剂型（片剂、胶囊、口服液等）",
  "manufacturer": "生产厂家（如果可见）",
  "usage": "用法用量（如果包装上有说明）",
  "indications": ["适应症（如果可见）"],
  "confidence": 85
}

注意：
1. dosagePerUnit 必须是数字类型，不要加引号
2. 如果某些信息无法从图片识别，可以设为 null 或空字符串
3. 请尽量从图片中提取真实信息，不要编造
4. 返回纯JSON，不要有任何额外文字`;

      const result = await callVisionAI(base64, mimeType, imagePrompt);
      
      console.log('Vision API response:', result.content.substring(0, 200));
      
      // 解析 JSON
      try {
        // 清理可能的 markdown 代码块
        let content = result.content;
        content = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
        
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const medicineInfo = JSON.parse(jsonMatch[0]);
          
          // 检查是否识别到有效信息
          if (medicineInfo.error) {
            return NextResponse.json({ 
              error: medicineInfo.error,
              suggestion: medicineInfo.suggestion || '请尝试手动输入药品名称',
            }, { status: 200 });
          }
          
          return NextResponse.json({ 
            success: true, 
            medicine: medicineInfo,
            source: 'image_recognition',
            provider: result.provider
          });
        }
      } catch (parseError) {
        console.error('JSON parse error from vision:', parseError);
      }
      
      // 如果无法解析 JSON，返回原始内容
      return NextResponse.json({ 
        success: false, 
        error: '无法识别图片中的药品信息',
        rawResponse: result.content.substring(0, 500),
        suggestion: '请尝试拍摄更清晰的图片，或手动输入药品名称',
        provider: result.provider
      });
      
    } else if (medicineName) {
      // ==========================================
      // 药品名称搜索模式 - 使用文本 AI
      // ==========================================
      const apiKey = process.env.DEEPSEEK_API_KEY || process.env.QWEN_API_KEY;
      
      if (!apiKey) {
        return NextResponse.json({ error: 'AI服务未配置' }, { status: 500 });
      }
      
      const prompt = `你是一个专业的药剂师助手。请根据药品名称"${medicineName}"，提供详细的药品信息。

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

      const messages = [
        { 
          role: 'system', 
          content: '你是一个专业的药剂师助手，帮助用户了解药品信息。请始终以JSON格式返回信息，不要包含markdown代码块标记。' 
        },
        { role: 'user', content: prompt }
      ];
      
      console.log('Calling text AI for medicine:', medicineName);
      
      // 确定使用哪个 API
      const baseUrl = process.env.DEEPSEEK_API_KEY 
        ? 'https://api.deepseek.com/chat/completions'
        : 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
      
      const model = process.env.DEEPSEEK_API_KEY ? 'deepseek-chat' : 'qwen-turbo';
      
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 1500,
          temperature: 0.3,
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Text AI API error:', response.status, errorText);
        
        if (response.status === 401) {
          return NextResponse.json({ error: 'API密钥无效，请检查配置' }, { status: 500 });
        } else if (response.status === 429) {
          return NextResponse.json({ error: '请求过于频繁，请稍后再试' }, { status: 429 });
        }
        
        return NextResponse.json({ error: `AI服务暂时不可用 (${response.status})` }, { status: 500 });
      }
      
      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';
      
      // 解析 JSON
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const medicineInfo = JSON.parse(jsonMatch[0]);
          return NextResponse.json({ success: true, medicine: medicineInfo });
        }
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
      }
      
      return NextResponse.json({ 
        success: true, 
        medicine: { rawResponse: content },
        message: 'AI返回的信息格式不标准，请检查'
      });
      
    } else {
      return NextResponse.json({ error: '请提供药品图片或名称' }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Medicine recognition error:', error);
    return NextResponse.json({ error: '药品识别失败，请稍后重试' }, { status: 500 });
  }
}
