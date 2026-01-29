import mongoose, { Schema, Document } from 'mongoose';

export interface ISleepLog extends Document {
  userId: string;
  date: Date;
  bedtime: string;
  wakeTime: string;
  totalHours: number;
  quality: number; // 1-10
  latency: number; // minutes to fall asleep
  awakenings: number;
  dreams: boolean;
  factors: {
    caffeine: boolean;
    alcohol: boolean;
    exercise: boolean;
    screenTime: boolean;
    stress: boolean;
    lateNightEating: boolean;
  };
  environment: {
    temperature: string;
    noise: string;
    light: string;
  };
  morningFeeling: number; // 1-10
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SleepLogSchema = new Schema<ISleepLog>(
  {
    userId: { type: String, required: true, index: true },
    date: { type: Date, required: true },
    bedtime: String,
    wakeTime: String,
    totalHours: Number,
    quality: { type: Number, min: 1, max: 10 },
    latency: Number,
    awakenings: Number,
    dreams: Boolean,
    factors: {
      caffeine: Boolean,
      alcohol: Boolean,
      exercise: Boolean,
      screenTime: Boolean,
      stress: Boolean,
      lateNightEating: Boolean,
    },
    environment: {
      temperature: String,
      noise: String,
      light: String,
    },
    morningFeeling: { type: Number, min: 1, max: 10 },
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.models.SleepLog || mongoose.model<ISleepLog>('SleepLog', SleepLogSchema);

