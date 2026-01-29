// 急救指南预设文档索引
// 文件存放在 public/guides/emergency/ 目录下

// 预设指南映射表：情况名称 -> 文件路径
// 所有常见急救情况都有预设指南
export const emergencyGuideMap: Record<string, string> = {
  // 心脏急症
  '胸痛': '/guides/emergency/cardiac-胸痛.md',
  '心悸': '/guides/emergency/cardiac-心悸.md',
  '呼吸困难': '/guides/emergency/cardiac-呼吸困难.md',
  '晕厥': '/guides/emergency/cardiac-晕厥.md',
  '心脏骤停': '/guides/emergency/cardiac-心脏骤停.md',
  
  // 呼吸急症
  '哮喘发作': '/guides/emergency/breathing-哮喘发作.md',
  '异物窒息': '/guides/emergency/breathing-异物窒息.md',
  '过敏性休克': '/guides/emergency/breathing-过敏性休克.md',
  '溺水': '/guides/emergency/breathing-溺水.md',
  '一氧化碳中毒': '/guides/emergency/breathing-一氧化碳中毒.md',
  
  // 外伤急救
  '骨折': '/guides/emergency/trauma-骨折.md',
  '大量出血': '/guides/emergency/trauma-大量出血.md',
  '头部外伤': '/guides/emergency/trauma-头部外伤.md',
  '烧伤烫伤': '/guides/emergency/trauma-烧伤烫伤.md',
  '刀刺伤': '/guides/emergency/trauma-刀刺伤.md',
  
  // 神经急症
  '中风': '/guides/emergency/neurological-中风.md',
  '癫痫发作': '/guides/emergency/neurological-癫痫发作.md',
  '严重头痛': '/guides/emergency/neurological-严重头痛.md',
  '意识丧失': '/guides/emergency/neurological-意识丧失.md',
  '抽搐': '/guides/emergency/neurological-抽搐.md',
  
  // 中毒急救
  '食物中毒': '/guides/emergency/poisoning-食物中毒.md',
  '药物过量': '/guides/emergency/poisoning-药物过量.md',
  '化学品中毒': '/guides/emergency/poisoning-化学品中毒.md',
  '蛇虫咬伤': '/guides/emergency/poisoning-蛇虫咬伤.md',
  '酒精中毒': '/guides/emergency/poisoning-酒精中毒.md',
  
  // 温度急症
  '中暑': '/guides/emergency/thermal-中暑.md',
  '热射病': '/guides/emergency/thermal-热射病.md',
  '低体温症': '/guides/emergency/thermal-低体温症.md',
  '冻伤': '/guides/emergency/thermal-冻伤.md',
  
  // 儿童急救
  '高热惊厥': '/guides/emergency/pediatric-高热惊厥.md',
  '异物吞咽': '/guides/emergency/pediatric-异物吞咽.md',
  '婴儿窒息': '/guides/emergency/pediatric-婴儿窒息.md',
  '跌落伤': '/guides/emergency/pediatric-跌落伤.md',
  
  // 火灾急救
  '火灾逃生': '/guides/emergency/fire-火灾逃生.md',
  '烟雾吸入': '/guides/emergency/fire-烟雾吸入.md',
  '衣物着火': '/guides/emergency/fire-衣物着火.md',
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

