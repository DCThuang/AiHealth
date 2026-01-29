import mongoose, { Schema, Document } from 'mongoose';

export interface IMedication extends Document {
  userId: string;
  name: string;
  genericName?: string;
  dosage: string;
  frequency: string;
  timeOfDay: string[];
  purpose: string;
  startDate: Date;
  endDate?: Date;
  prescribedBy?: string;
  sideEffects?: string[];
  interactions?: string[];
  notes?: string;
  reminders: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MedicationSchema = new Schema<IMedication>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    genericName: String,
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    timeOfDay: [String],
    purpose: String,
    startDate: { type: Date, required: true },
    endDate: Date,
    prescribedBy: String,
    sideEffects: [String],
    interactions: [String],
    notes: String,
    reminders: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Medication || mongoose.model<IMedication>('Medication', MedicationSchema);

