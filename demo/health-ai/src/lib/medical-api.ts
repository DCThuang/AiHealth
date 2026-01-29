/**
 * 医学数据API服务
 * 
 * 使用的免费API：
 * 1. OpenFDA - 美国FDA药物数据 (https://open.fda.gov/apis/)
 * 2. RxNorm - 药物名称和交互作用 (https://rxnav.nlm.nih.gov/)
 * 3. MedlinePlus - 健康信息 (https://medlineplus.gov/)
 * 4. ICD-10 - 疾病分类 (https://clinicaltables.nlm.nih.gov/)
 */

// OpenFDA 药物搜索
export interface DrugInfo {
  name: string;
  genericName?: string;
  brandNames: string[];
  dosageForm?: string;
  route?: string;
  purpose?: string;
  warnings?: string[];
  interactions?: string[];
}

// 从OpenFDA搜索药物信息
export async function searchDrugByName(drugName: string): Promise<DrugInfo | null> {
  try {
    const response = await fetch(
      `https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${encodeURIComponent(drugName)}"+openfda.generic_name:"${encodeURIComponent(drugName)}"&limit=1`
    );
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      return null;
    }
    
    const drug = data.results[0];
    
    return {
      name: drug.openfda?.brand_name?.[0] || drugName,
      genericName: drug.openfda?.generic_name?.[0],
      brandNames: drug.openfda?.brand_name || [],
      dosageForm: drug.dosage_and_administration?.[0],
      route: drug.openfda?.route?.[0],
      purpose: drug.purpose?.[0] || drug.indications_and_usage?.[0],
      warnings: drug.warnings || drug.warnings_and_cautions || [],
      interactions: drug.drug_interactions || [],
    };
  } catch (error) {
    console.error('OpenFDA API error:', error);
    return null;
  }
}

// RxNorm 药物交互检查
export interface DrugInteraction {
  drug1: string;
  drug2: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
}

// 从RxNorm获取药物RxCUI
async function getRxCUI(drugName: string): Promise<string | null> {
  try {
    const response = await fetch(
      `https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${encodeURIComponent(drugName)}`
    );
    
    if (!response.ok) return null;
    
    const data = await response.json();
    return data.idGroup?.rxnormId?.[0] || null;
  } catch {
    return null;
  }
}

// 检查两种药物的交互作用
export async function checkDrugInteraction(drug1: string, drug2: string): Promise<DrugInteraction | null> {
  try {
    const [rxcui1, rxcui2] = await Promise.all([
      getRxCUI(drug1),
      getRxCUI(drug2),
    ]);
    
    if (!rxcui1 || !rxcui2) {
      return null;
    }
    
    const response = await fetch(
      `https://rxnav.nlm.nih.gov/REST/interaction/list.json?rxcuis=${rxcui1}+${rxcui2}`
    );
    
    if (!response.ok) return null;
    
    const data = await response.json();
    
    const interactions = data.fullInteractionTypeGroup?.[0]?.fullInteractionType?.[0]?.interactionPair;
    
    if (!interactions || interactions.length === 0) {
      return null;
    }
    
    const interaction = interactions[0];
    
    return {
      drug1,
      drug2,
      severity: interaction.severity?.toLowerCase() || 'medium',
      description: interaction.description || '可能存在药物相互作用，请咨询医生或药师。',
    };
  } catch (error) {
    console.error('RxNorm API error:', error);
    return null;
  }
}

// 常见症状列表（中文）
export const COMMON_SYMPTOMS = [
  // 头部
  { id: 'headache', name: '头痛', category: '头部' },
  { id: 'dizziness', name: '头晕', category: '头部' },
  { id: 'migraine', name: '偏头痛', category: '头部' },
  
  // 眼睛
  { id: 'eye_pain', name: '眼睛疼痛', category: '眼睛' },
  { id: 'blurred_vision', name: '视力模糊', category: '眼睛' },
  { id: 'dry_eyes', name: '眼睛干涩', category: '眼睛' },
  
  // 耳鼻喉
  { id: 'earache', name: '耳痛', category: '耳鼻喉' },
  { id: 'tinnitus', name: '耳鸣', category: '耳鼻喉' },
  { id: 'nasal_congestion', name: '鼻塞', category: '耳鼻喉' },
  { id: 'runny_nose', name: '流鼻涕', category: '耳鼻喉' },
  { id: 'sore_throat', name: '喉咙痛', category: '耳鼻喉' },
  
  // 呼吸系统
  { id: 'cough', name: '咳嗽', category: '呼吸系统' },
  { id: 'shortness_of_breath', name: '气短', category: '呼吸系统' },
  { id: 'chest_tightness', name: '胸闷', category: '呼吸系统' },
  
  // 心血管
  { id: 'palpitations', name: '心悸', category: '心血管' },
  { id: 'chest_pain', name: '胸痛', category: '心血管' },
  
  // 消化系统
  { id: 'stomach_pain', name: '胃痛', category: '消化系统' },
  { id: 'nausea', name: '恶心', category: '消化系统' },
  { id: 'vomiting', name: '呕吐', category: '消化系统' },
  { id: 'bloating', name: '腹胀', category: '消化系统' },
  { id: 'diarrhea', name: '腹泻', category: '消化系统' },
  { id: 'constipation', name: '便秘', category: '消化系统' },
  { id: 'heartburn', name: '胃灼热', category: '消化系统' },
  
  // 肌肉骨骼
  { id: 'back_pain', name: '背痛', category: '肌肉骨骼' },
  { id: 'neck_pain', name: '颈部疼痛', category: '肌肉骨骼' },
  { id: 'joint_pain', name: '关节痛', category: '肌肉骨骼' },
  { id: 'muscle_pain', name: '肌肉酸痛', category: '肌肉骨骼' },
  
  // 皮肤
  { id: 'rash', name: '皮疹', category: '皮肤' },
  { id: 'itching', name: '瘙痒', category: '皮肤' },
  
  // 全身性
  { id: 'fever', name: '发热', category: '全身性' },
  { id: 'fatigue', name: '疲劳', category: '全身性' },
  { id: 'weakness', name: '乏力', category: '全身性' },
  { id: 'chills', name: '寒战', category: '全身性' },
  { id: 'sweating', name: '出汗', category: '全身性' },
  { id: 'weight_loss', name: '体重下降', category: '全身性' },
  { id: 'weight_gain', name: '体重增加', category: '全身性' },
  
  // 神经系统
  { id: 'numbness', name: '麻木', category: '神经系统' },
  { id: 'tingling', name: '刺痛', category: '神经系统' },
  { id: 'tremor', name: '颤抖', category: '神经系统' },
  
  // 精神/情绪
  { id: 'insomnia', name: '失眠', category: '精神/情绪' },
  { id: 'anxiety', name: '焦虑', category: '精神/情绪' },
  { id: 'depression', name: '抑郁', category: '精神/情绪' },
  { id: 'stress', name: '压力大', category: '精神/情绪' },
  { id: 'memory_loss', name: '记忆力下降', category: '精神/情绪' },
];

// 常见疾病/慢性病列表
export const CHRONIC_CONDITIONS = [
  { id: 'hypertension', name: '高血压', category: '心血管' },
  { id: 'diabetes', name: '糖尿病', category: '内分泌' },
  { id: 'heart_disease', name: '冠心病', category: '心血管' },
  { id: 'hyperlipidemia', name: '高血脂', category: '心血管' },
  { id: 'asthma', name: '哮喘', category: '呼吸系统' },
  { id: 'copd', name: '慢性阻塞性肺病', category: '呼吸系统' },
  { id: 'arthritis', name: '关节炎', category: '骨骼肌肉' },
  { id: 'osteoporosis', name: '骨质疏松', category: '骨骼肌肉' },
  { id: 'thyroid', name: '甲状腺疾病', category: '内分泌' },
  { id: 'gastritis', name: '慢性胃炎', category: '消化系统' },
  { id: 'hepatitis', name: '肝炎', category: '消化系统' },
  { id: 'kidney_disease', name: '慢性肾病', category: '泌尿系统' },
  { id: 'depression_chronic', name: '抑郁症', category: '精神心理' },
  { id: 'anxiety_disorder', name: '焦虑症', category: '精神心理' },
  { id: 'migraine_chronic', name: '偏头痛', category: '神经系统' },
  { id: 'epilepsy', name: '癫痫', category: '神经系统' },
];

// 常见过敏原
export const COMMON_ALLERGENS = [
  { id: 'penicillin', name: '青霉素', category: '药物' },
  { id: 'sulfa', name: '磺胺类药物', category: '药物' },
  { id: 'aspirin', name: '阿司匹林', category: '药物' },
  { id: 'nsaids', name: '非甾体抗炎药', category: '药物' },
  { id: 'pollen', name: '花粉', category: '环境' },
  { id: 'dust', name: '尘螨', category: '环境' },
  { id: 'animal_dander', name: '动物皮屑', category: '环境' },
  { id: 'mold', name: '霉菌', category: '环境' },
  { id: 'peanuts', name: '花生', category: '食物' },
  { id: 'tree_nuts', name: '坚果', category: '食物' },
  { id: 'milk', name: '牛奶', category: '食物' },
  { id: 'eggs', name: '鸡蛋', category: '食物' },
  { id: 'shellfish', name: '贝类海鲜', category: '食物' },
  { id: 'fish', name: '鱼类', category: '食物' },
  { id: 'wheat', name: '小麦', category: '食物' },
  { id: 'soy', name: '大豆', category: '食物' },
  { id: 'latex', name: '乳胶', category: '其他' },
  { id: 'bee_sting', name: '蜂蜇', category: '其他' },
];

// 康复类型
export const REHAB_CONDITIONS = [
  { id: 'lumbar_disc', name: '腰椎间盘突出', category: '脊柱' },
  { id: 'cervical_spondylosis', name: '颈椎病', category: '脊柱' },
  { id: 'frozen_shoulder', name: '肩周炎', category: '上肢' },
  { id: 'tennis_elbow', name: '网球肘', category: '上肢' },
  { id: 'carpal_tunnel', name: '腕管综合征', category: '上肢' },
  { id: 'knee_osteoarthritis', name: '膝关节炎', category: '下肢' },
  { id: 'knee_replacement', name: '膝关节置换术后', category: '下肢' },
  { id: 'hip_replacement', name: '髋关节置换术后', category: '下肢' },
  { id: 'ankle_sprain', name: '踝关节扭伤', category: '下肢' },
  { id: 'stroke', name: '脑卒中康复', category: '神经系统' },
  { id: 'acl_surgery', name: '前交叉韧带重建术后', category: '下肢' },
  { id: 'rotator_cuff', name: '肩袖损伤', category: '上肢' },
];

