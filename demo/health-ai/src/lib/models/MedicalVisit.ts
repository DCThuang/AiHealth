import mongoose, { Schema, Document } from 'mongoose';

export interface IMedicalVisit extends Document {
  userId: string;
  type: 'outpatient' | 'emergency' | 'inpatient' | 'checkup';
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  hospital: string;
  department: string;
  doctor?: string;
  appointmentDate: Date;
  symptoms: string[];
  symptomDescription: string;
  aiSuggestion?: string;
  documents: {
    type: 'id_card' | 'medical_card' | 'insurance' | 'previous_records' | 'test_results' | 'other';
    name: string;
    prepared: boolean;
    notes?: string;
  }[];
  questions: string[];
  diagnosis?: string;
  prescription?: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }[];
  followUpDate?: Date;
  cost?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MedicalVisitSchema = new Schema<IMedicalVisit>(
  {
    userId: { type: String, required: true, index: true },
    type: { 
      type: String, 
      enum: ['outpatient', 'emergency', 'inpatient', 'checkup'],
      default: 'outpatient'
    },
    status: {
      type: String,
      enum: ['planned', 'in_progress', 'completed', 'cancelled'],
      default: 'planned'
    },
    hospital: { type: String, required: true },
    department: { type: String, required: true },
    doctor: String,
    appointmentDate: { type: Date, required: true },
    symptoms: [String],
    symptomDescription: String,
    aiSuggestion: String,
    documents: [{
      type: { type: String, enum: ['id_card', 'medical_card', 'insurance', 'previous_records', 'test_results', 'other'] },
      name: String,
      prepared: { type: Boolean, default: false },
      notes: String,
    }],
    questions: [String],
    diagnosis: String,
    prescription: [{
      name: String,
      dosage: String,
      frequency: String,
      duration: String,
    }],
    followUpDate: Date,
    cost: Number,
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.models.MedicalVisit || mongoose.model<IMedicalVisit>('MedicalVisit', MedicalVisitSchema);

