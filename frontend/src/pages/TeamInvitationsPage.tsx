import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchReceivedInvitations, acceptTeamInvite, rejectTeamInvite } from '../features/teams/invitationSlice';
import { fetchMyTeam } from '../features/teams/teamSlice';
import { Mail, Check, X, Users, Tag, AlertCircle, CheckCircle, ArrowLeft, RefreshCw } from 'lucide-react';

const TeamInvitationsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { receivedInvitations, isLoading, error } = useSelector(
    (state: RootState) => state.invitations
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchReceivedInvitations());
  }, [dispatch]);

  const handleAccept = async (invitationId: string) => {
    setActionError(null);
    setActionSuccess(null);

    const resultAction = await dispatch(acceptTeamInvite(invitationId));
    if (acceptTeamInvite.fulfilled.match(resultAction)) {
      setActionSuccess('Joined team successfully! Redirecting...');
      dispatch(fetchMyTeam());
      setTimeout(() => {
        navigate('/team-dashboard');
      }, 1500);
    } else {
      setActionError(resultAction.payload as string || 'Failed to accept invitation');
    }
  };

  const handleReject = async (invitationId: string) => {
    setActionError(null);
    setActionSuccess(null);

    const resultAction = await dispatch(rejectTeamInvite(invitationId));
    if (rejectTeamInvite.fulfilled.match(resultAction)) {
      setActionSuccess('Invitation rejected successfully.');
    } else {
      setActionError(resultAction.payload as string || 'Failed to reject invitation');
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <header className="flex items-center gap-4 border-b border-dark-700 pb-6">
          <Link
            to="/developer-dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-dark-900 border border-dark-800 text-slate-400 hover:text-slate-200 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Team <span className="text-gradient">Invitations</span>
            </h1>
            <p className="text-sm text-slate-400">Review pending squad invites from team leaders to collaborate on higher Budget Contracts.</p>
          </div>
        </header>

        {/* Feedback alerts */}
        {(actionError || error) && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-medium text-red-400">
            <AlertCircle className="h-4 w-4" />
            <span>{actionError || error}</span>
          </div>
        )}

        {actionSuccess && (
          <div className="flex items-center gap-2 rounded-xl bg-accent-500/10 border border-accent-500/20 p-4 text-xs font-medium text-accent-400">
            <CheckCircle className="h-4 w-4" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Invitations List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="h-10 w-10 animate-spin text-primary-500" />
            <p className="text-sm text-slate-400">Loading invitations...</p>
          </div>
        ) : receivedInvitations.length === 0 ? (
          <div className="glass-card p-12 text-center max-w-md mx-auto space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-dark-800 border border-dark-700 text-slate-400 mx-auto">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">No Invites</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              You do not have any pending team invitations at the moment. Try assembling your own squad from the developer dashboard!
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {receivedInvitations.map((inv) => (
              <div
                key={inv._id}
                className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-dark-700/50 hover:border-dark-600/50 transition duration-300"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary-400">
                    <Users className="h-4 w-4" />
                    <span>Invite from: {inv.inviter?.name} ({inv.inviter?.email})</span>
                  </div>

                  <h3 className="text-2xl font-extrabold text-slate-100">{inv.team?.name}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{inv.team?.description}</p>

                  {inv.team?.skills && inv.team.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {inv.team.skills.map((skill) => (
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
                    onClick={() => handleReject(inv._id)}
                    className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-4 py-2.5 text-xs font-bold text-red-400 transition"
                  >
                    <X className="h-4 w-4" /> Reject
                  </button>
                  <button
                    onClick={() => handleAccept(inv._id)}
                    className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent-600 hover:bg-accent-700 px-5 py-2.5 text-xs font-bold text-white transition"
                  >
                    <Check className="h-4 w-4" /> Accept & Join
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamInvitationsPage;
