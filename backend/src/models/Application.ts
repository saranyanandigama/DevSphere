import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
  project: mongoose.Types.ObjectId;
  applicantType: 'individual' | 'team';
  applicantUser?: mongoose.Types.ObjectId;
  applicantTeam?: mongoose.Types.ObjectId;
  proposal: string;
  relevantExperience: string;
  status: 'pending' | 'in-review' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    applicantType: {
      type: String,
      enum: ['individual', 'team'],
      required: true
    },
    applicantUser: { type: Schema.Types.ObjectId, ref: 'User' },
    applicantTeam: { type: Schema.Types.ObjectId, ref: 'Team' },
    proposal: { type: String, required: true },
    relevantExperience: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'in-review', 'accepted', 'rejected'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

export default mongoose.model<IApplication>('Application', ApplicationSchema);
