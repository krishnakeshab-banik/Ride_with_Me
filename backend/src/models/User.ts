import mongoose, { Schema } from 'mongoose';

export interface UserDocument {
  supabaseUserId: string;
  phone: string;
  firstName: string;
  lastName: string;
  photoDataUrl: string | null;
  community: 'university' | 'general';
  universityName: string | null;
  degreeLabel: string | null;
  programmeLabel: string | null;
  academicYear: 'year-1' | 'year-2' | 'year-3' | 'year-4' | null;
  email: string;
  emailVerified: boolean;
  campusEmail: string | null;
  campusVerified: boolean;
  usualDestination: string | null;
  onboardingComplete: boolean;
  preferences?: Record<string, unknown>;
  savedPlace?: Record<string, unknown> | null;
  notifications?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    supabaseUserId: { type: String, required: true, unique: true, index: true },
    phone: { type: String, default: '' },
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    photoDataUrl: { type: String, default: null },
    community: { type: String, enum: ['university', 'general'], default: 'general' },
    universityName: { type: String, default: null },
    degreeLabel: { type: String, default: null },
    programmeLabel: { type: String, default: null },
    academicYear: { type: String, enum: ['year-1', 'year-2', 'year-3', 'year-4', null], default: null },
    email: { type: String, default: '' },
    emailVerified: { type: Boolean, default: false },
    campusEmail: { type: String, default: null, index: true, sparse: true },
    campusVerified: { type: Boolean, default: false },
    usualDestination: { type: String, default: null },
    onboardingComplete: { type: Boolean, default: false },
    preferences: { type: Schema.Types.Mixed },
    savedPlace: { type: Schema.Types.Mixed, default: null },
    notifications: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

export const UserModel =
  (mongoose.models.User as mongoose.Model<UserDocument> | undefined) ??
  mongoose.model<UserDocument>('User', userSchema);
