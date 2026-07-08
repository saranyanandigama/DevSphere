import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchMyTeam, disbandTeam, leaveTeam } from '../features/teams/teamSlice';
import { fetchSentInvitations, sendTeamInvite, cancelTeamInvite } from '../features/teams/invitationSlice';
import TeamMemberList from '../components/TeamMemberList';
import {
  Users,
  UserPlus,
  Trash2,
  Mail,
  AlertCircle,
  CheckCircle,
  Tag,
  Star,
  Zap,
  ArrowLeft,
  RefreshCw,
  XCircle,
  LogOut,
  Briefcase
} from 'lucide-react';

const TeamDashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { myTeam, isLoading: isTeamLoading, error: teamError } = useSelector(
    (state: RootState) => state.teams
  );
  const { sentInvitations, isLoading: isInviteLoading, error: inviteError } = useSelector(
    (state: RootState) => state.invitations
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const [inviteEmail, setInviteEmail] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchMyTeam());
  }, [dispatch]);

  useEffect(() => {
    if (myTeam && user && myTeam.leader?._id === user._id) {
      dispatch(fetchSentInvitations());
    }
  }, [dispatch, myTeam, user]);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);

    if (!inviteEmail.trim()) {
      setActionError('Please enter a developer email address');
      return;
    }

    const resultAction = await dispatch(sendTeamInvite({ inviteeEmail: inviteEmail.trim() }));
    if (sendTeamInvite.fulfilled.match(resultAction)) {
      setActionSuccess(`Invitation sent successfully to ${inviteEmail}!`);
      setInviteEmail('');
      dispatch(fetchSentInvitations());
    } else {
      setActionError(resultAction.payload as string || 'Failed to send invitation');
    }
  };

  const handleCancelInvite = async (invitationId: string) => {
    setActionError(null);
    setActionSuccess(null);
    const resultAction = await dispatch(cancelTeamInvite(invitationId));
    if (cancelTeamInvite.fulfilled.match(resultAction)) {
      setActionSuccess('Invitation cancelled successfully.');
      dispatch(fetchSentInvitations());
    } else {
      setActionError(resultAction.payload as string || 'Failed to cancel invitation');
    }
  };

  const handleDisband = async () => {
    if (!myTeam) return;
    if (window.confirm('Are you sure you want to disband this team? All members will be detached, and invitations will be cancelled.')) {
      setActionError(null);
      const resultAction = await dispatch(disbandTeam(myTeam._id));
      if (disbandTeam.fulfilled.match(resultAction)) {
        navigate('/developer-dashboard');
      } else {
        setActionError(resultAction.payload as string || 'Failed to disband team');
      }
    }
  };

  const handleLeave = async () => {
    if (!myTeam) return;
    if (window.confirm('Are you sure you want to leave this team?')) {
      setActionError(null);
      const resultAction = await dispatch(leaveTeam());
      if (leaveTeam.fulfilled.match(resultAction)) {
        navigate('/developer-dashboard');
      } else {
        setActionError(resultAction.payload as string || 'Failed to leave team');
      }
    }
  };

  const getInviteStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-500/10 border border-accent-500/20 px-2 py-0.5 text-[10px] font-bold text-accent-400">
            Joined
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400">
            Rejected
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-700/25 border border-slate-700/40 px-2 py-0.5 text-[10px] font-bold text-slate-400">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 text-[10px] font-bold text-yellow-400">
            Pending
          </span>
        );
    }
  };

  if (isTeamLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark-950 text-slate-100">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-10 w-10 animate-spin text-primary-500" />
          <p className="text-sm text-slate-400">Loading team dashboard...</p>
        </div>
      </div>
    );
  }

  // Not in a team view
  if (!myTeam) {
    return (
      <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10 flex items-center justify-center">
        <div className="glass-card p-8 text-center max-w-md w-full space-y-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-dark-800 border border-dark-700 text-slate-400 mx-auto shadow-inner">
            <Users className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold tracking-tight">No Team Active</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              DevSphere enables developers to auto-assemble into high-velocity teams. You are currently working as an isolated freelancer.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <Link
              to="/teams/create"
              className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition"
            >
              Assemble a Team
            </Link>
            <Link
              to="/teams/invitations"
              className="inline-flex items-center justify-center rounded-xl border border-dark-700 bg-dark-900 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-dark-800 transition"
            >
              Check Incoming Invites
            </Link>
            <Link
              to="/developer-dashboard"
              className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition mt-2 font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isLeader = user?._id === myTeam.leader?._id;
  const pendingReceivedInvitesCount = sentInvitations.filter(inv => inv.status === 'pending').length;

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-dark-700 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              <Link to="/developer-dashboard" className="hover:text-primary-400 transition">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-slate-300">Team Dashboard</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Team: <span className="text-gradient">{myTeam.name}</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage members, invite developers, and review collaborative contract details.
            </p>
          </div>

          <div className="flex gap-3">
            {!isLeader && (
              <button
                onClick={handleLeave}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 hover:bg-red-500/20 px-4 py-2.5 text-xs font-bold text-red-400 transition self-start sm:self-center"
              >
                <LogOut className="h-4 w-4" /> Leave Team
              </button>
            )}
            {isLeader && (
              <button
                onClick={handleDisband}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 hover:bg-red-500/20 px-4 py-2.5 text-xs font-bold text-red-400 transition self-start sm:self-center"
              >
                <Trash2 className="h-4 w-4" /> Disband Team
              </button>
            )}
          </div>
        </header>

        {/* Feedback alerts */}
        {(actionError || inviteError || teamError) && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-medium text-red-400">
            <AlertCircle className="h-4 w-4" />
            <span>{actionError || inviteError || teamError}</span>
          </div>
        )}

        {actionSuccess && (
          <div className="flex items-center gap-2 rounded-xl bg-accent-500/10 border border-accent-500/20 p-4 text-xs font-medium text-accent-400">
            <CheckCircle className="h-4 w-4" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Workspace Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Columns: Team Info & Members */}
          <div className="lg:col-span-2 space-y-6">
            {/* Mission Card */}
            <div className="glass-card p-6 md:p-8 space-y-4">
              <h3 className="text-lg font-bold text-slate-200 border-b border-dark-700/60 pb-2">Core Mission</h3>
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                {myTeam.description || 'No description added yet. Add one in settings.'}
              </p>
              {myTeam.primarySkills && myTeam.primarySkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-dark-700/40 mt-4">
                  {myTeam.primarySkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-md bg-primary-500/10 px-2 py-0.5 text-xs font-medium text-primary-400 border border-primary-500/15"
                    >
                      <Tag className="h-3 w-3" /> {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Member List */}
            <div className="glass-card p-6 md:p-8 space-y-6">
              <h3 className="text-lg font-bold text-slate-200 border-b border-dark-700/60 pb-2">
                Team Roster ({myTeam.members?.length || 0})
              </h3>
              <TeamMemberList
                members={myTeam.members || []}
                leaderId={myTeam.leader?._id}
                teamId={myTeam._id}
                isLeader={isLeader}
              />
            </div>

            {/* Active Projects (Placeholder Section as required by Dashboard Display) */}
            <div className="glass-card p-6 md:p-8 space-y-4">
              <h3 className="text-lg font-bold text-slate-200 border-b border-dark-700/60 pb-2">Active Projects</h3>
              <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400 text-sm space-y-2">
                <Briefcase className="h-8 w-8 text-slate-500" />
                <p>No active project contracts currently in progress.</p>
                <p className="text-xs text-slate-500">Visit the project list to bid on available development opportunities.</p>
              </div>
            </div>
          </div>

          {/* Right Column: Invites & Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Team Stats */}
            <div className="glass-card p-6 space-y-4">
              <h3 className="font-bold text-slate-200 border-b border-dark-700/60 pb-3">Telemetry Scores</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-dark-900/60 rounded-xl p-4 border border-dark-700/40 text-center">
                  <div className="flex items-center justify-center gap-1 text-yellow-400 mb-1">
                    <Star className="h-4 w-4 fill-yellow-400" />
                    <span className="text-sm font-extrabold text-slate-200">{myTeam.rating.toFixed(1)}</span>
                  </div>
                  <p className="text-[9px] uppercase font-bold text-slate-500">Team Rating</p>
                </div>
                <div className="bg-dark-900/60 rounded-xl p-4 border border-dark-700/40 text-center">
                  <div className="flex items-center justify-center gap-1 text-accent-400 mb-1">
                    <Zap className="h-4 w-4 fill-accent-400" />
                    <span className="text-sm font-extrabold text-slate-200">{myTeam.successRate}%</span>
                  </div>
                  <p className="text-[9px] uppercase font-bold text-slate-500">Success Rate</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-2 border-t border-dark-700/50 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold uppercase">Visibility</span>
                  <span className="text-slate-300 capitalize">{myTeam.visibility}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold uppercase">Status</span>
                  <span className="text-accent-400 font-bold uppercase tracking-wider">{myTeam.status}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold uppercase">Pending Invites</span>
                  <span className="text-slate-300">{pendingReceivedInvitesCount}</span>
                </div>
              </div>
            </div>

            {/* Invite Form (Leader Only) */}
            {isLeader && (
              <div className="glass-card p-6 space-y-6">
                <div>
                  <h3 className="font-bold text-slate-200 border-b border-dark-700/60 pb-3">Invite Developer</h3>
                  <p className="text-xs text-slate-400 mt-2">Only the Team Leader can invite developers. Added developers must accept to join.</p>
                </div>

                <form onSubmit={handleInviteSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Developer Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="developer@devsphere.com"
                        className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 pl-9 pr-4 text-xs text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 py-2.5 text-xs font-bold text-white hover:bg-primary-700 transition"
                    disabled={isInviteLoading}
                  >
                    <UserPlus className="h-4 w-4" /> Send Invitation
                  </button>
                </form>
              </div>
            )}

            {/* Sent invitations status log (Leader Only) */}
            {isLeader && sentInvitations.length > 0 && (
              <div className="glass-card p-6 space-y-4">
                <h3 className="font-bold text-slate-200 border-b border-dark-700/60 pb-3">Sent Invitations</h3>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {sentInvitations.map((inv) => (
                    <div key={inv._id} className="flex items-center justify-between gap-3 text-xs p-2 rounded-lg bg-dark-900/30 border border-dark-800">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-200 truncate">{inv.invitee?.name}</p>
                        <p className="text-[9px] text-slate-500 truncate">{inv.invitee?.email}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {getInviteStatusBadge(inv.status)}
                        {inv.status === 'pending' && (
                          <button
                            onClick={() => handleCancelInvite(inv._id)}
                            className="text-red-400 hover:text-red-300 transition"
                            title="Cancel Invite"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamDashboard;
