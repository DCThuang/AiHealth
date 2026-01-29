import mongoose, { Schema, Document } from 'mongoose';

export interface IMoodLog extends Document {
  userId: string;
  date: Date;
  mood: number; // 1-10
  emotions: string[];
  thoughts: string;
  situation: string;
  physicalSensations?: string[];
  copingStrategies?: string[];
  gratitude?: string[];
  sleepQuality?: number;
  energyLevel?: number;
  anxietyLevel?: number;
  cbtExercise?: {
    automaticThought: string;
    cognitiveDistortion?: string;
    rationalResponse: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const MoodLogSchema = new Schema<IMoodLog>(
  {
    userId: { type: String, required: true, index: true },
    date: { type: Date, required: true },
    mood: { type: Number, min: 1, max: 10, required: true },
    emotions: [String],
    thoughts: String,
    situation: String,
    physicalSensations: [String],
    copingStrategies: [String],
    gratitude: [String],
    sleepQuality: { type: Number, min: 1, max: 10 },
    energyLevel: { type: Number, min: 1, max: 10 },
    anxietyLevel: { type: Number, min: 1, max: 10 },
    cbtExercise: {
      automaticThought: String,
      cognitiveDistortion: String,
      rationalResponse: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.MoodLog || mongoose.model<IMoodLog>('MoodLog', MoodLogSchema);

