import mongoose, { Schema, Document } from 'mongoose';

export interface ISymptomLog extends Document {
  userId: string;
  date: Date;
  symptoms: {
    name: string;
    severity: number; // 1-10
    location?: string;
    duration?: string;
  }[];
  mood: number; // 1-5
  sleep: {
    hours: number;
    quality: number; // 1-5
  };
  diet: {
    meals: string[];
    water: number; // cups
    caffeine: boolean;
    alcohol: boolean;
  };
  activity: {
    type: string;
    duration: number; // minutes
  }[];
  stress: number; // 1-10
  notes: string;
  weather?: string;
  triggers?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SymptomLogSchema = new Schema<ISymptomLog>(
  {
    userId: { type: String, required: true, index: true },
    date: { type: Date, required: true },
    symptoms: [{
      name: { type: String, required: true },
      severity: { type: Number, min: 1, max: 10 },
      location: String,
      duration: String,
    }],
    mood: { type: Number, min: 1, max: 5 },
    sleep: {
      hours: Number,
      quality: { type: Number, min: 1, max: 5 },
    },
    diet: {
      meals: [String],
      water: Number,
      caffeine: Boolean,
      alcohol: Boolean,
    },
    activity: [{
      type: String,
      duration: Number,
    }],
    stress: { type: Number, min: 1, max: 10 },
    notes: String,
    weather: String,
    triggers: [String],
  },
  { timestamps: true }
);

export default mongoose.models.SymptomLog || mongoose.model<ISymptomLog>('SymptomLog', SymptomLogSchema);

