import mongoose, { Schema, Document } from 'mongoose';

export interface IDeveloperProfile {
  skills: string[];
  githubProfile?: string;
  linkedinProfile?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  availability: boolean;
  collaborationScore: number;
  githubData?: {
    publicRepos: number;
    languages: string[];
    starsCount: number;
    verifiedSkills: string[];
  };
}

export interface ICompanyProfile {
  description?: string;
  website?: string;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'developer' | 'company' | 'admin';
  avatar?: string;
  developerProfile?: IDeveloperProfile;
  companyProfile?: ICompanyProfile;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['developer', 'company', 'admin'], default: 'developer' },
    avatar: { type: String, default: '' },
    developerProfile: {
      skills: [{ type: String }],
      githubProfile: { type: String, default: '' },
      linkedinProfile: { type: String, default: '' },
      portfolioUrl: { type: String, default: '' },
      resumeUrl: { type: String, default: '' },
      availability: { type: Boolean, default: true },
      collaborationScore: { type: Number, default: 100 },
      githubData: {
        publicRepos: { type: Number, default: 0 },
        languages: [{ type: String }],
        starsCount: { type: Number, default: 0 },
        verifiedSkills: [{ type: String }]
      }
    },
    companyProfile: {
      description: { type: String, default: '' },
      website: { type: String, default: '' }
    }
  },
  { timestamps: true }
);

// We will add the comparePassword logic directly in our authentication services or models
// But let's define it using a method or keep it simple with bcrypt in controllers/services.
// For clean schema design, let's keep bcrypt in the helper/controller functions.

export default mongoose.model<IUser>('User', UserSchema);
