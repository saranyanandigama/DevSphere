import mongoose, { Schema, Document } from 'mongoose';

export interface IPortfolioProject {
  title: string;
  description: string;
  link?: string;
}

export interface ITeam extends Document {
  name: string;
  description?: string;
  leader: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  primarySkills: string[];
  portfolioProjects: IPortfolioProject[];
  rating: number;
  successRate: number;
  visibility: 'public' | 'private';
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    leader: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    primarySkills: [{ type: String }],
    portfolioProjects: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        link: { type: String, default: '' }
      }
    ],
    rating: { type: Number, default: 5.0 },
    successRate: { type: Number, default: 100 },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public'
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    }
  },
  { timestamps: true }
);

export default mongoose.model<ITeam>('Team', TeamSchema);
