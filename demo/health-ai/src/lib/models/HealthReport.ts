import mongoose, { Schema, Document } from 'mongoose';

// 报告类型
export type ReportType = 
  | 'diary'       // 健康日记
  | 'medication'  // 用药管家
  | 'mental'      // 心理助手
  | 'sleep'       // 睡眠优化
  | 'rehab'       // 康复指导
  | 'family'      // 家人关爱
  | 'followup'    // 康复随访
  | 'medical'     // 就医助手
  | 'emergency'   // 急救指南
  | 'general';    // 通用报告

export interface IHealthReport extends Document {
  userId: string;
  type: ReportType;
  title: string;
  content: string;
  context: {
    // 通用字段
    mood?: number;
    symptoms?: string[];
    medications?: string[];
    emotions?: string[];
    stressLevel?: number;
    sleepHours?: number;
    triggers?: string[];
    notes?: string;
    // 扩展字段
    condition?: string;      // 康复条件
    exercises?: string[];    // 康复练习
    familyMember?: string;   // 家人信息
    procedure?: string;      // 手术/治疗类型
    hospital?: string;       // 医院
    doctor?: string;         // 医生
    emergency?: string;      // 急救类型
    situation?: string;      // 情况描述
    checkItems?: string[];   // 检查项目
  };
  aiProvider: string;
  aiModel?: string;
  createdAt: Date;
  updatedAt: Date;
}

const HealthReportSchema = new Schema<IHealthReport>(
  {
    userId: { type: String, required: true, index: true },
    type: { 
      type: String, 
      required: true, 
      enum: ['diary', 'medication', 'mental', 'sleep', 'rehab', 'family', 'followup', 'medical', 'emergency', 'general'],
      index: true,
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    context: {
      mood: Number,
      symptoms: [String],
      medications: [String],
      emotions: [String],
      stressLevel: Number,
      sleepHours: Number,
      triggers: [String],
      notes: String,
    },
    aiProvider: { type: String, required: true },
    aiModel: String,
  },
  { timestamps: true }
);

// 复合索引：用户ID + 类型 + 创建时间
HealthReportSchema.index({ userId: 1, type: 1, createdAt: -1 });

export default mongoose.models.HealthReport || mongoose.model<IHealthReport>('HealthReport', HealthReportSchema);

