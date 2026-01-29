/**
 * AI服务配置
 * 
 * 支持多个AI平台，按优先级自动切换：
 * 1. Deepseek - 中国公司，中文能力强，500万tokens免费
 * 2. 通义千问 (Qwen) - 阿里云，100万tokens/月免费
 * 3. 智谱AI (GLM) - 清华系，新用户500万tokens
 * 4. OpenAI - 需要付费，作为备选
 * 
 * 视觉识别：
 * - 阿里云 Qwen-VL (推荐)
 * - 智谱 GLM-4V
 * - OpenAI GPT-4 Vision
 */

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | AIMessageContent[];
}

export interface AIMessageContent {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: { url: string };
}

export interface AIResponse {
  content: string;
  provider: string;
  model: string;
}

// 文本 AI 提供商配置
const AI_PROVIDERS = {
  deepseek: {
    name: 'Deepseek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
    envKey: 'DEEPSEEK_API_KEY',
  },
  qwen: {
    name: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-turbo',
    envKey: 'QWEN_API_KEY',
  },
  zhipu: {
    name: '智谱AI',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4-flash',
    envKey: 'ZHIPU_API_KEY',
  },
  openai: {
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-3.5-turbo',
    envKey: 'OPENAI_API_KEY',
  },
};

// 视觉 AI 提供商配置
const VISION_PROVIDERS = {
  dashscope: {
    name: '阿里云 Qwen-VL',
    baseUrl: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation',
    model: 'qwen-vl-plus',
    envKey: 'DASHSCOPE_API_KEY',
  },
  zhipu: {
    name: '智谱 GLM-4V',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4v',
    envKey: 'ZHIPU_API_KEY',
  },
  openai: {
    name: 'OpenAI GPT-4V',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
    envKey: 'OPENAI_API_KEY',
  },
};

type ProviderKey = keyof typeof AI_PROVIDERS;
type VisionProviderKey = keyof typeof VISION_PROVIDERS;

// 获取可用的AI提供商
function getAvailableProvider(): { key: ProviderKey; config: typeof AI_PROVIDERS[ProviderKey]; apiKey: string } | null {
  const providerOrder: ProviderKey[] = ['deepseek', 'qwen', 'zhipu', 'openai'];
  
  for (const key of providerOrder) {
    const config = AI_PROVIDERS[key];
    const apiKey = process.env[config.envKey];
    if (apiKey) {
      return { key, config, apiKey };
    }
  }
  
  return null;
}

// 调用AI API
export async function callAI(messages: AIMessage[], systemPrompt?: string): Promise<AIResponse> {
  const provider = getAvailableProvider();
  
  if (!provider) {
    // 如果没有配置任何API Key，返回模拟响应
    return generateMockResponse(messages);
  }
  
  const { config, apiKey } = provider;
  
  const allMessages: AIMessage[] = [];
  
  if (systemPrompt) {
    allMessages.push({ role: 'system', content: systemPrompt });
  }
  
  allMessages.push(...messages);
  
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: allMessages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      content: data.choices[0].message.content,
      provider: config.name,
      model: config.model,
    };
  } catch (error) {
    console.error('AI API call failed:', error);
    return generateMockResponse(messages);
  }
}

// 模拟AI响应（当没有配置API Key时使用）
function generateMockResponse(messages: AIMessage[]): AIResponse {
  const lastMessage = messages[messages.length - 1]?.content || '';
  
  // 基于关键词生成模拟响应
  let content = '';
  
  if (lastMessage.includes('症状') || lastMessage.includes('头痛') || lastMessage.includes('不舒服')) {
    content = `根据您描述的症状，我有以下建议：

1. **休息与观察**：建议先充分休息，观察症状变化。

2. **生活方式调整**：
   - 保持规律作息
   - 避免过度劳累
   - 适当运动

3. **注意事项**：
   - 多喝水
   - 清淡饮食
   - 避免刺激性食物

⚠️ **重要提醒**：如果症状持续加重或出现其他不适，请及时就医。以上建议仅供参考，不能替代专业医疗诊断。`;
  } else if (lastMessage.includes('药') || lastMessage.includes('吃药')) {
    content = `关于用药建议：

1. **按时服药**：请严格按照医嘱或说明书服用。

2. **注意事项**：
   - 注意药物的服用时间（饭前/饭后）
   - 避免与某些食物同服
   - 注意可能的副作用

3. **药物相互作用**：
   - 服用多种药物时需注意间隔时间
   - 如有疑问请咨询医生或药师

⚠️ **免责声明**：具体用药请遵医嘱，本建议仅供参考。`;
  } else if (lastMessage.includes('睡眠') || lastMessage.includes('失眠')) {
    content = `改善睡眠的建议：

1. **睡前习惯**：
   - 睡前1小时停止使用电子设备
   - 避免咖啡因和酒精
   - 尝试放松练习

2. **环境优化**：
   - 保持卧室安静、黑暗
   - 温度控制在18-22°C
   - 选择舒适的床品

3. **作息规律**：
   - 固定时间入睡和起床
   - 避免白天长时间午睡

如果失眠持续超过2周，建议就医检查。`;
  } else if (lastMessage.includes('心情') || lastMessage.includes('焦虑') || lastMessage.includes('压力')) {
    content = `心理健康建议：

1. **放松技巧**：
   - 深呼吸练习：吸气4秒-屏息7秒-呼气8秒
   - 渐进式肌肉放松
   - 正念冥想

2. **生活调整**：
   - 规律运动有助于释放压力
   - 保持社交联系
   - 培养健康的兴趣爱好

3. **认知调整**：
   - 识别负面思维模式
   - 关注当下，而非担忧未来
   - 记录感恩日记

如果焦虑或情绪问题严重影响生活，建议寻求专业心理帮助。`;
  } else {
    content = `感谢您的咨询。

作为您的健康AI助手，我可以帮助您：
- 分析健康数据和症状
- 提供生活方式建议
- 用药提醒和注意事项
- 心理健康支持

请告诉我您具体想了解什么，我会尽力为您提供帮助。

⚠️ 请注意：AI建议仅供参考，不能替代专业医疗诊断。如有严重不适，请及时就医。`;
  }
  
  return {
    content,
    provider: 'Mock (请配置AI API Key)',
    model: 'mock-response',
  };
}

// 健康分析系统提示词
export const HEALTH_SYSTEM_PROMPT = `你是一个专业的健康AI助手，名叫"健康小助手"。你的职责是：

1. 根据用户描述的症状，提供初步的健康建议和可能的原因分析
2. 提醒用户注意事项和生活方式调整建议
3. 在必要时建议用户就医

重要原则：
- 始终保持专业、友善的态度
- 明确告知用户AI建议不能替代专业医疗诊断
- 对于严重症状，优先建议就医
- 回答要简洁明了，分点列出
- 使用中文回答

请记住：你是健康助手，不是医生。你可以提供健康建议，但不能进行诊断或开处方。`;

// 症状分析
export async function analyzeSymptoms(symptoms: string[], context?: string): Promise<AIResponse> {
  const userMessage = `
我今天有以下症状：${symptoms.join('、')}
${context ? `补充说明：${context}` : ''}

请帮我分析可能的原因，并给出健康建议。
`;
  
  return callAI([{ role: 'user', content: userMessage }], HEALTH_SYSTEM_PROMPT);
}

// 药物相互作用检查
export async function checkDrugInteractions(drugs: string[]): Promise<AIResponse> {
  const userMessage = `
我目前正在服用以下药物：${drugs.join('、')}

请帮我检查这些药物之间是否有相互作用或需要注意的事项。
`;
  
  return callAI([{ role: 'user', content: userMessage }], HEALTH_SYSTEM_PROMPT);
}

// 睡眠建议
export async function getSleepAdvice(sleepData: {
  hours: number;
  quality: number;
  factors: string[];
}): Promise<AIResponse> {
  const userMessage = `
我的睡眠情况：
- 睡眠时长：${sleepData.hours}小时
- 睡眠质量评分：${sleepData.quality}/10
- 影响因素：${sleepData.factors.join('、') || '无'}

请根据我的睡眠情况给出改善建议。
`;
  
  return callAI([{ role: 'user', content: userMessage }], HEALTH_SYSTEM_PROMPT);
}

// 情绪分析和建议
export async function getMentalHealthAdvice(moodData: {
  mood: number;
  emotions: string[];
  thoughts?: string;
}): Promise<AIResponse> {
  const userMessage = `
我今天的情绪状态：
- 心情评分：${moodData.mood}/10
- 感受到的情绪：${moodData.emotions.join('、')}
${moodData.thoughts ? `- 我的想法：${moodData.thoughts}` : ''}

请给我一些心理健康方面的建议和支持。
`;
  
  return callAI([{ role: 'user', content: userMessage }], HEALTH_SYSTEM_PROMPT);
}

// 康复进度评估
export async function evaluateRehabProgress(data: {
  condition: string;
  currentPhase: number;
  painLevel: number;
  completedExercises: number;
  totalExercises: number;
}): Promise<AIResponse> {
  const userMessage = `
我的康复情况：
- 康复项目：${data.condition}
- 当前阶段：第${data.currentPhase}阶段
- 今日疼痛等级：${data.painLevel}/10
- 训练完成情况：${data.completedExercises}/${data.totalExercises}

请评估我的康复进度并给出建议。
`;
  
  return callAI([{ role: 'user', content: userMessage }], HEALTH_SYSTEM_PROMPT);
}

// ==========================================
// 视觉 AI 服务
// ==========================================

// 获取可用的视觉 AI 提供商
function getAvailableVisionProvider(): { key: VisionProviderKey; config: typeof VISION_PROVIDERS[VisionProviderKey]; apiKey: string } | null {
  // 优先使用 DASHSCOPE（阿里云）
  const dashscopeKey = process.env.DASHSCOPE_API_KEY;
  if (dashscopeKey) {
    return { 
      key: 'dashscope', 
      config: VISION_PROVIDERS.dashscope, 
      apiKey: dashscopeKey 
    };
  }
  
  // 其次使用智谱
  const zhipuKey = process.env.ZHIPU_API_KEY;
  if (zhipuKey) {
    return { 
      key: 'zhipu', 
      config: VISION_PROVIDERS.zhipu, 
      apiKey: zhipuKey 
    };
  }
  
  // 最后使用 OpenAI
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    return { 
      key: 'openai', 
      config: VISION_PROVIDERS.openai, 
      apiKey: openaiKey 
    };
  }
  
  return null;
}

// 调用视觉 AI API
export async function callVisionAI(
  imageBase64: string, 
  mimeType: string,
  prompt: string
): Promise<AIResponse> {
  const provider = getAvailableVisionProvider();
  
  if (!provider) {
    return {
      content: JSON.stringify({ error: '未配置视觉AI服务', suggestion: '请在 .env.local 中配置 DASHSCOPE_API_KEY' }),
      provider: 'None',
      model: 'none',
    };
  }
  
  const { key, config, apiKey } = provider;
  
  console.log(`Using vision provider: ${config.name}`);
  
  try {
    let response: Response;
    
    if (key === 'dashscope') {
      // 阿里云 Qwen-VL API 格式
      response = await fetch(config.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.VISION_MODEL || config.model,
          input: {
            messages: [
              {
                role: 'user',
                content: [
                  { image: `data:${mimeType};base64,${imageBase64}` },
                  { text: prompt }
                ]
              }
            ]
          },
          parameters: {
            max_tokens: 1500,
          }
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Dashscope Vision API error:', response.status, errorText);
        throw new Error(`Vision API error: ${response.status}`);
      }
      
      const data = await response.json();
      const content = data.output?.choices?.[0]?.message?.content?.[0]?.text || 
                      data.output?.text || 
                      JSON.stringify(data);
      
      return {
        content,
        provider: config.name,
        model: config.model,
      };
      
    } else if (key === 'zhipu') {
      // 智谱 GLM-4V API 格式
      response = await fetch(config.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } }
              ]
            }
          ],
          max_tokens: 1500,
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Zhipu Vision API error:', response.status, errorText);
        throw new Error(`Vision API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        content: data.choices?.[0]?.message?.content || '',
        provider: config.name,
        model: config.model,
      };
      
    } else {
      // OpenAI GPT-4V API 格式
      response = await fetch(config.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } }
              ]
            }
          ],
          max_tokens: 1500,
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('OpenAI Vision API error:', response.status, errorText);
        throw new Error(`Vision API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        content: data.choices?.[0]?.message?.content || '',
        provider: config.name,
        model: config.model,
      };
    }
    
  } catch (error) {
    console.error('Vision AI call failed:', error);
    return {
      content: JSON.stringify({ error: '视觉AI调用失败', detail: String(error) }),
      provider: config.name,
      model: config.model,
    };
  }
}

// 获取当前配置的 AI 服务信息
export function getAIConfig() {
  const textProvider = getAvailableProvider();
  const visionProvider = getAvailableVisionProvider();
  
  return {
    text: textProvider ? {
      provider: textProvider.config.name,
      model: textProvider.config.model,
    } : null,
    vision: visionProvider ? {
      provider: visionProvider.config.name,
      model: visionProvider.config.model,
    } : null,
  };
}

