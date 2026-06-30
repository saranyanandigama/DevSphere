import mongoose, { Schema, Document } from 'mongoose';

export interface ITeamInvitation extends Document {
  team: mongoose.Types.ObjectId;
  inviter: mongoose.Types.ObjectId;
  invitee: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const TeamInvitationSchema = new Schema<ITeamInvitation>(
  {
    team: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
    inviter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    invitee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

// Prevent duplicate pending invitations for the same user to the same team
TeamInvitationSchema.index({ team: 1, invitee: 1, status: 1 });

export default mongoose.model<ITeamInvitation>('TeamInvitation', TeamInvitationSchema);
