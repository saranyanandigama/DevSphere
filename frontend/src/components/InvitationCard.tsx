import React from 'react';
import { IInvitation } from '../features/teams/invitationSlice';
import { Check, X, Users, Tag } from 'lucide-react';

interface InvitationCardProps {
  invitation: IInvitation;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  isLoading: boolean;
}

const InvitationCard: React.FC<InvitationCardProps> = ({
  invitation,
  onAccept,
  onReject,
  isLoading
}) => {
  return (
    <div className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-dark-700/50 hover:border-dark-600/50 transition duration-300">
      <div className="space-y-3 flex-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary-400">
          <Users className="h-4 w-4" />
          <span>Invite from: {invitation.inviter?.name} ({invitation.inviter?.email})</span>
        </div>

        <h3 className="text-2xl font-extrabold text-slate-100">{invitation.team?.name}</h3>
        <p className="text-sm text-slate-400 leading-relaxed">{invitation.team?.description}</p>

        {invitation.team?.primarySkills && invitation.team.primarySkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {invitation.team.primarySkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 rounded-md bg-primary-500/10 px-2 py-0.5 text-xs font-semibold text-primary-400 border border-primary-500/15"
              >
                <Tag className="h-3 w-3" /> {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 w-full md:w-auto border-t border-dark-700/40 md:border-none pt-4 md:pt-0">
        <button
          onClick={() => onReject(invitation._id)}
          disabled={isLoading}
          className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-4 py-2.5 text-xs font-bold text-red-400 transition disabled:opacity-50"
        >
          <X className="h-4 w-4" /> Reject
        </button>
        <button
          onClick={() => onAccept(invitation._id)}
          disabled={isLoading}
          className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent-600 hover:bg-accent-700 px-5 py-2.5 text-xs font-bold text-white transition disabled:opacity-50"
        >
          <Check className="h-4 w-4" /> Accept & Join
        </button>
      </div>
    </div>
  );
};

export default InvitationCard;
