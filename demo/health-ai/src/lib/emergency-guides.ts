// 急救指南预设文档索引
// 文件存放在 public/guides/emergency/ 目录下

// 预设指南映射表：情况名称 -> 文件路径
export const emergencyGuideMap: Record<string, string> = {
  // 心脏急症
  '胸痛': '/guides/emergency/cardiac-胸痛.md',
  '心脏骤停': '/guides/emergency/cardiac-心脏骤停.md',
  
  // 呼吸急症
  '异物窒息': '/guides/emergency/breathing-异物窒息.md',
  '溺水': '/guides/emergency/breathing-溺水.md',
  '过敏性休克': '/guides/emergency/breathing-过敏性休克.md',
  
  // 外伤急救
  '骨折': '/guides/emergency/trauma-骨折.md',
  '大量出血': '/guides/emergency/trauma-大量出血.md',
  '烧伤烫伤': '/guides/emergency/trauma-烧伤烫伤.md',
  
  // 神经急症
  '中风': '/guides/emergency/neurological-中风.md',
  
  // 中毒急救
  '食物中毒': '/guides/emergency/poisoning-食物中毒.md',
  
  // 温度急症
  '中暑': '/guides/emergency/thermal-中暑.md',
  '热射病': '/guides/emergency/thermal-中暑.md', // 同一篇文章涵盖
  
  // 儿童急救
  '高热惊厥': '/guides/emergency/pediatric-高热惊厥.md',
  
  // 火灾急救
  '火灾逃生': '/guides/emergency/fire-火灾逃生.md',
};

// 检查是否有预设指南
export function hasPresetGuide(situation: string): boolean {
  return situation in emergencyGuideMap;
}

// 获取预设指南路径
export function getGuideUrl(situation: string): string | null {
  return emergencyGuideMap[situation] || null;
}

// 获取所有有预设指南的情况列表
export function getPresetSituations(): string[] {
  return Object.keys(emergencyGuideMap);
}

// 加载预设指南内容
export async function loadPresetGuide(situation: string): Promise<string | null> {
  const url = getGuideUrl(situation);
  if (!url) return null;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Failed to load guide: ${url}`);
      return null;
    }
    return await response.text();
  } catch (error) {
    console.error(`Error loading guide for ${situation}:`, error);
    return null;
  }
}

