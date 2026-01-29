import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

// 语音/文字智能解析 API - 解析自然语言输入
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { text, type } = await request.json();
    
    if (!text) {
      return NextResponse.json({ error: '请提供输入内容' }, { status: 400 });
    }
    
    const apiKey = process.env.DEEPSEEK_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ error: 'AI服务未配置' }, { status: 500 });
    }
    
    let prompt = '';
    
    switch (type) {
      case 'medication':
        prompt = `请解析以下用药相关的自然语言描述，提取信息并返回JSON格式：

用户输入："${text}"

请返回：
{
  "action": "add" 或 "record" 或 "reminder",
  "medications": [
    {
      "name": "药品名称",
      "quantity": 数量（数字）,
      "unit": "片/粒/ml等",
      "timing": "服用时间（早上/中午/晚上/饭前/饭后等）",
      "frequency": "频率（每天/隔天等，如果提到）"
    }
  ],
  "notes": "其他备注信息",
  "confidence": 置信度0-100
}

示例：
- "吃了两片阿莫西林" → {"action":"record","medications":[{"name":"阿莫西林","quantity":2,"unit":"片"}],"confidence":95}
- "明天早上记得吃感冒药" → {"action":"reminder","medications":[{"name":"感冒药","timing":"早上"}],"notes":"明天","confidence":85}
- "添加布洛芬每天三次每次一片" → {"action":"add","medications":[{"name":"布洛芬","quantity":1,"unit":"片","frequency":"每天三次"}],"confidence":90}

请确保返回有效的JSON格式。`;
        break;
        
      case 'symptom':
        prompt = `请解析以下症状描述，提取信息并返回JSON格式：

用户输入："${text}"

请返回：
{
  "symptoms": [
    {
      "name": "症状名称",
      "severity": 严重程度1-10,
      "duration": "持续时间",
      "location": "部位（如果适用）"
    }
  ],
  "mood": 心情1-10,
  "possibleCauses": ["可能原因1", "可能原因2"],
  "suggestions": ["建议1", "建议2"],
  "needsAttention": true/false（是否需要就医）,
  "confidence": 置信度0-100
}

示例：
- "头有点痛，可能是昨晚没睡好" → {"symptoms":[{"name":"头痛","severity":4}],"possibleCauses":["睡眠不足"],"needsAttention":false,"confidence":90}
- "胃很不舒服，恶心想吐" → {"symptoms":[{"name":"胃部不适","severity":6},{"name":"恶心","severity":5}],"needsAttention":true,"confidence":85}

请确保返回有效的JSON格式。`;
        break;
        
      case 'sleep':
        prompt = `请解析以下睡眠相关描述，提取信息并返回JSON格式：

用户输入："${text}"

请返回：
{
  "bedtime": "入睡时间（HH:MM格式）",
  "wakeTime": "起床时间（HH:MM格式）",
  "quality": 睡眠质量1-10,
  "totalHours": 总睡眠小时数,
  "issues": ["睡眠问题1", "睡眠问题2"],
  "factors": ["影响因素1", "影响因素2"],
  "dreams": true/false（是否做梦）,
  "suggestions": ["改善建议1", "改善建议2"],
  "confidence": 置信度0-100
}

示例：
- "昨晚11点睡7点起，但是中间醒了好几次" → {"bedtime":"23:00","wakeTime":"07:00","quality":5,"totalHours":8,"issues":["夜间多次醒来"],"confidence":90}
- "睡得不好，一直做噩梦" → {"quality":3,"dreams":true,"issues":["噩梦"],"confidence":80}

请确保返回有效的JSON格式。`;
        break;
        
      case 'mood':
        prompt = `请解析以下心情/情绪描述，提取信息并返回JSON格式：

用户输入："${text}"

请返回：
{
  "mood": 心情分数1-10,
  "emotions": ["情绪1", "情绪2"],
  "situation": "触发情况",
  "thoughts": "主要想法",
  "physicalSensations": ["身体感受1", "身体感受2"],
  "copingStrategies": ["建议的应对方式1", "建议的应对方式2"],
  "supportiveMessage": "一句温暖的话",
  "confidence": 置信度0-100
}

示例：
- "今天心情不好，工作压力太大了" → {"mood":3,"emotions":["压力","焦虑"],"situation":"工作压力","copingStrategies":["深呼吸","适当休息"],"supportiveMessage":"工作辛苦了，记得照顾好自己","confidence":90}

请确保返回有效的JSON格式。`;
        break;
        
      default:
        prompt = `请解析以下健康相关描述，提取关键信息并返回JSON格式：

用户输入："${text}"

请分析这段话属于哪个类型（medication/symptom/sleep/mood/other），并提取相关信息：
{
  "type": "类型",
  "extracted": { 根据类型提取的结构化信息 },
  "summary": "简要总结",
  "suggestions": ["建议1", "建议2"],
  "confidence": 置信度0-100
}`;
    }
    
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
        temperature: 0.3,
      }),
    });
    
    if (!response.ok) {
      throw new Error('AI服务调用失败');
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // 解析 JSON
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return NextResponse.json({ success: true, parsed });
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
    }
    
    return NextResponse.json({ 
      success: false, 
      error: '解析失败',
      rawResponse: content 
    });
    
  } catch (error) {
    console.error('Voice input error:', error);
    return NextResponse.json({ error: '解析失败，请稍后重试' }, { status: 500 });
  }
}

