import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  password: string;
  name: string;
  avatar?: string;
  phone?: string;
  birthday?: Date;
  gender?: 'male' | 'female' | 'other';
  height?: number; // cm
  weight?: number; // kg
  bloodType?: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  settings: {
    notifications: {
      medication: boolean;
      diary: boolean;
      family: boolean;
      appointment: boolean;
    };
    theme: 'light' | 'dark' | 'system';
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { 
      type: String, 
      required: true, 
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { 
      type: String, 
      required: true,
      minlength: 6,
    },
    name: { 
      type: String, 
      required: true,
      trim: true,
    },
    avatar: String,
    phone: String,
    birthday: Date,
    gender: { 
      type: String, 
      enum: ['male', 'female', 'other'] 
    },
    height: Number,
    weight: Number,
    bloodType: String,
    allergies: { type: [String], default: [] },
    chronicConditions: { type: [String], default: [] },
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    settings: {
      notifications: {
        medication: { type: Boolean, default: true },
        diary: { type: Boolean, default: true },
        family: { type: Boolean, default: true },
        appointment: { type: Boolean, default: true },
      },
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      language: { type: String, default: 'zh-CN' },
    },
  },
  { timestamps: true }
);

// email 的 unique: true 已经自动创建了索引，无需重复创建

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
