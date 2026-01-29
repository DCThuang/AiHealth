import mongoose, { Schema, Document } from 'mongoose';

export interface IHealthReport extends Document {
  userId: string;
  type: 'diary' | 'medication' | 'mental' | 'sleep' | 'general';
  title: string;
  content: string;
  context: {
    mood?: number;
    symptoms?: string[];
    medications?: string[];
    emotions?: string[];
    stressLevel?: number;
    sleepHours?: number;
    triggers?: string[];
    notes?: string;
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
      enum: ['diary', 'medication', 'mental', 'sleep', 'general'],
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

