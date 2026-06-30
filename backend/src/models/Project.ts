import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  title: string;
  description: string;
  client: mongoose.Types.ObjectId; // Ref User (role: company)
  budget: number;
  duration: string;
  requiredSkills: string[];
  category: string;
  deadline: Date;
  teamSizeRequired: number;
  status: 'open' | 'in-progress' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    client: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    budget: { type: Number, required: true, min: 0 },
    duration: { type: String, required: true },
    requiredSkills: [{ type: String, required: true }],
    category: { type: String, required: true, trim: true },
    deadline: { type: Date, required: true },
    teamSizeRequired: { type: Number, default: 1, min: 1 },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'cancelled'],
      default: 'open'
    }
  },
  { timestamps: true }
);

export default mongoose.model<IProject>('Project', ProjectSchema);
