import mongoose, { Schema, Document } from 'mongoose';

export interface IFollowUp extends Document {
  userId: string;
  procedureType: string; // surgery type or condition
  procedureDate: Date;
  hospital: string;
  doctor: string;
  phase: 'acute' | 'recovery' | 'maintenance';
  checkpoints: {
    date: Date;
    questions: {
      question: string;
      answer: string | number | boolean;
      flag?: 'normal' | 'caution' | 'urgent';
    }[];
    overallRisk: 'low' | 'medium' | 'high';
    recommendation: string;
    symptoms?: string[];
    vitalSigns?: {
      temperature?: number;
      bloodPressure?: { systolic: number; diastolic: number };
      heartRate?: number;
      oxygenLevel?: number;
    };
    woundStatus?: {
      redness: number;
      swelling: number;
      discharge: boolean;
      pain: number;
    };
    mobility?: number;
    painLevel?: number;
    notes?: string;
  }[];
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    endDate?: Date;
  }[];
  restrictions: string[];
  followUpAppointments: {
    date: Date;
    purpose: string;
    completed: boolean;
    notes?: string;
  }[];
  emergencyInstructions: string[];
  doctorSummary?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FollowUpSchema = new Schema<IFollowUp>(
  {
    userId: { type: String, required: true, index: true },
    procedureType: { type: String, required: true },
    procedureDate: { type: Date, required: true },
    hospital: String,
    doctor: String,
    phase: { type: String, enum: ['acute', 'recovery', 'maintenance'], default: 'acute' },
    checkpoints: [{
      date: Date,
      questions: [{
        question: String,
        answer: Schema.Types.Mixed,
        flag: { type: String, enum: ['normal', 'caution', 'urgent'] },
      }],
      overallRisk: { type: String, enum: ['low', 'medium', 'high'] },
      recommendation: String,
      symptoms: [String],
      vitalSigns: {
        temperature: Number,
        bloodPressure: { systolic: Number, diastolic: Number },
        heartRate: Number,
        oxygenLevel: Number,
      },
      woundStatus: {
        redness: Number,
        swelling: Number,
        discharge: Boolean,
        pain: Number,
      },
      mobility: Number,
      painLevel: Number,
      notes: String,
    }],
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      endDate: Date,
    }],
    restrictions: [String],
    followUpAppointments: [{
      date: Date,
      purpose: String,
      completed: Boolean,
      notes: String,
    }],
    emergencyInstructions: [String],
    doctorSummary: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.FollowUp || mongoose.model<IFollowUp>('FollowUp', FollowUpSchema);

