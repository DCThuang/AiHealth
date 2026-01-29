import mongoose, { Schema, Document } from 'mongoose';

export interface IRehabExercise extends Document {
  userId: string;
  condition: string; // e.g., "腰痛", "肩周炎"
  phase: number; // rehabilitation phase 1-4
  exercises: {
    name: string;
    description: string;
    sets: number;
    reps: number;
    duration?: number;
    imageUrl?: string;
    videoUrl?: string;
  }[];
  startDate: Date;
  targetDate?: Date;
  progress: {
    date: Date;
    completed: boolean;
    painLevel: number;
    notes?: string;
  }[];
  currentPainLevel: number;
  initialPainLevel: number;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RehabExerciseSchema = new Schema<IRehabExercise>(
  {
    userId: { type: String, required: true, index: true },
    condition: { type: String, required: true },
    phase: { type: Number, default: 1 },
    exercises: [{
      name: { type: String, required: true },
      description: String,
      sets: Number,
      reps: Number,
      duration: Number,
      imageUrl: String,
      videoUrl: String,
    }],
    startDate: { type: Date, required: true },
    targetDate: Date,
    progress: [{
      date: Date,
      completed: Boolean,
      painLevel: Number,
      notes: String,
    }],
    currentPainLevel: { type: Number, min: 0, max: 10 },
    initialPainLevel: { type: Number, min: 0, max: 10 },
    notes: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.RehabExercise || mongoose.model<IRehabExercise>('RehabExercise', RehabExerciseSchema);

