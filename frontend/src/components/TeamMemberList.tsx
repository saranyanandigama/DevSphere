import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { IUser, removeMember, transferLeadership } from '../features/teams/teamSlice';
import { User, UserX, Crown, Activity } from 'lucide-react';

interface TeamMemberListProps {
  members: IUser[];
  leaderId: string;
  teamId: string;
  isLeader: boolean;
}

const TeamMemberList: React.FC<TeamMemberListProps> = ({
  members,
  leaderId,
  teamId,
  isLeader
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.teams);

  const handleRemove = async (userId: string, userName: string) => {
    if (window.confirm(`Are you sure you want to remove ${userName} from the team?`)) {
      await dispatch(removeMember({ teamId, userId }));
    }
  };

  const handleTransfer = async (newLeaderId: string, userName: string) => {
    if (
      window.confirm(
        `Are you sure you want to transfer team leadership to ${userName}? You will become a regular member.`
      )
    ) {
      await dispatch(transferLeadership({ teamId, newLeaderId }));
    }
  };

  return (
    <div className="space-y-4">
      {members.map((member) => {
        const isMemberLeader = member._id === leaderId;

        return (
          <div
            key={member._id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-dark-700/50 bg-dark-900/20 hover:border-dark-600/50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 border border-primary-500/15">
                {isMemberLeader ? (
                  <Crown className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-200">{member.name}</h4>
                  {isMemberLeader && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-yellow-400/10 px-1.5 py-0.5 text-[9px] font-extrabold text-yellow-400 border border-yellow-400/20">
                      LEADER
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">{member.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 justify-between sm:justify-end flex-wrap">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Activity className="h-3.5 w-3.5 text-primary-400" />
                <span>
                  Collab Score:{' '}
                  <span className="text-primary-400 font-bold">
                    {member.developerProfile?.collaborationScore || 100}/100
                  </span>
                </span>
              </div>

              {isLeader && !isMemberLeader && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleTransfer(member._id, member.name)}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1 rounded-lg border border-dark-700 bg-dark-900 hover:bg-dark-800 px-3 py-1.5 text-xs font-semibold text-slate-300 transition disabled:opacity-50"
                  >
                    Make Leader
                  </button>
                  <button
                    onClick={() => handleRemove(member._id, member.name)}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/25 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400 transition disabled:opacity-50"
                    title="Remove Member"
                  >
                    <UserX className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TeamMemberList;
