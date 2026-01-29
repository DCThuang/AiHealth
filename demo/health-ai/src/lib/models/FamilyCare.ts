import mongoose, { Schema, Document } from 'mongoose';

export interface IFamilyMember extends Document {
  caregiverId: string; // the user who is the caregiver
  name: string;
  relationship: string;
  age: number;
  conditions: string[];
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    timeOfDay: string[];
  }[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  doctor: {
    name: string;
    phone: string;
    specialty: string;
  };
  dailyCheckins: {
    date: Date;
    medication: boolean;
    bloodPressure?: { systolic: number; diastolic: number };
    bloodSugar?: number;
    temperature?: number;
    mood: number;
    appetite: number;
    sleep: number;
    symptoms?: string[];
    notes?: string;
    alertSent?: boolean;
  }[];
  alerts: {
    date: Date;
    type: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
    acknowledged: boolean;
  }[];
  appointments: {
    date: Date;
    doctor: string;
    purpose: string;
    location: string;
    notes?: string;
    completed: boolean;
  }[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FamilyMemberSchema = new Schema<IFamilyMember>(
  {
    caregiverId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    relationship: { type: String, required: true },
    age: Number,
    conditions: [String],
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      timeOfDay: [String],
    }],
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    doctor: {
      name: String,
      phone: String,
      specialty: String,
    },
    dailyCheckins: [{
      date: Date,
      medication: Boolean,
      bloodPressure: { systolic: Number, diastolic: Number },
      bloodSugar: Number,
      temperature: Number,
      mood: { type: Number, min: 1, max: 5 },
      appetite: { type: Number, min: 1, max: 5 },
      sleep: { type: Number, min: 1, max: 5 },
      symptoms: [String],
      notes: String,
      alertSent: Boolean,
    }],
    alerts: [{
      date: Date,
      type: String,
      message: String,
      severity: { type: String, enum: ['low', 'medium', 'high'] },
      acknowledged: Boolean,
    }],
    appointments: [{
      date: Date,
      doctor: String,
      purpose: String,
      location: String,
      notes: String,
      completed: Boolean,
    }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.FamilyMember || mongoose.model<IFamilyMember>('FamilyMember', FamilyMemberSchema);

