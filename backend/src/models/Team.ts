import mongoose, { Schema, Document } from 'mongoose';

export interface ITeamMember {
  user: mongoose.Types.ObjectId;
  role: 'leader' | 'member';
}

export interface IPortfolioProject {
  title: string;
  description: string;
  link?: string;
}

export interface ITeam extends Document {
  name: string;
  description?: string;
  creator: mongoose.Types.ObjectId;
  members: ITeamMember[];
  skills: string[];
  portfolioProjects: IPortfolioProject[];
  rating: number;
  successRate: number;
  status: 'active' | 'inactive' | 'disbanded';
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['leader', 'member'], default: 'member' }
      }
    ],
    skills: [{ type: String }],
    portfolioProjects: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        link: { type: String, default: '' }
      }
    ],
    rating: { type: Number, default: 5.0 },
    successRate: { type: Number, default: 100 },
    status: {
      type: String,
      enum: ['active', 'inactive', 'disbanded'],
      default: 'active'
    }
  },
  { timestamps: true }
);

export default mongoose.model<ITeam>('Team', TeamSchema);
