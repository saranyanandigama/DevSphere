import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchApplications, updateAppStatus } from '../features/applications/applicationSlice';
import {
  FileText,
  User,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  RefreshCw
} from 'lucide-react';

const ApplicationsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { applications, isLoading, error } = useSelector((state: RootState) => state.applications);
  const { user } = useSelector((state: RootState) => state.auth);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchApplications());
  }, [dispatch]);

  const handleStatusUpdate = async (id: string, status: 'pending' | 'in-review' | 'accepted' | 'rejected') => {
    setActionError(null);
    const resultAction = await dispatch(updateAppStatus({ id, status }));
    if (updateAppStatus.rejected.match(resultAction)) {
      setActionError(resultAction.payload as string || 'Failed to update application status.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-500/10 border border-accent-500/20 px-2.5 py-0.5 text-xs font-semibold text-accent-400">
            <CheckCircle className="h-3 w-3" /> Accepted
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-400">
            <XCircle className="h-3 w-3" /> Rejected
          </span>
        );
      case 'in-review':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-500/10 border border-primary-500/20 px-2.5 py-0.5 text-xs font-semibold text-primary-400">
            <Clock className="h-3 w-3" /> In Review
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-0.5 text-xs font-semibold text-yellow-400">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
    }
  };

  const isCompany = user?.role === 'company';

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-dark-700 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              <Link to={isCompany ? '/company-dashboard' : '/developer-dashboard'} className="hover:text-primary-400 transition">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-slate-300">Applications</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {isCompany ? 'Review ' : 'My '} <span className="text-gradient">Applications</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {isCompany
                ? 'Accept or reject developer applications for your published contracts.'
                : 'Track the status of submissions you made as an individual or team.'}
            </p>
          </div>
        </header>

        {actionError && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-medium text-red-400">
            <AlertCircle className="h-4 w-4" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Applications List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="h-10 w-10 animate-spin text-primary-500" />
            <p className="text-sm text-slate-400">Loading applications...</p>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 rounded-xl bg-red-500/10 border border-red-500/20 p-6 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <h4 className="font-bold">Error Loading Applications</h4>
              <p className="text-xs mt-1 text-red-400/80">{error}</p>
            </div>
          </div>
        ) : applications.length === 0 ? (
          <div className="glass-card p-12 text-center max-w-md mx-auto space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-dark-800 border border-dark-700 text-slate-400 mx-auto">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">No Applications</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              {isCompany
                ? "No developers have applied to your project posts yet."
                : "You haven't submitted any applications yet. Visit the project board to apply!"}
            </p>
            {!isCompany && (
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition"
              >
                Browse Projects
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map((app) => (
              <div
                key={app._id}
                className="glass-card p-6 space-y-4 border border-dark-700/50 hover:border-dark-600/50 transition duration-300"
              >
                {/* Title & Status */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-dark-700/40 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Project
                    </span>
                    <h3 className="text-lg font-bold text-slate-100 hover:text-primary-400 transition">
                      <Link to={`/projects/${app.project?._id}`}>{app.project?.title || 'Unknown Project'}</Link>
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-bold">
                      <DollarSign className="h-3.5 w-3.5 text-accent-500" />
                      <span>${app.project?.budget?.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="self-start sm:self-center">
                    {getStatusBadge(app.status)}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-3">
                  {isCompany && (
                    <div className="flex items-center gap-3 bg-dark-900/40 border border-dark-800 p-3 rounded-xl">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500/10 text-primary-400 border border-primary-500/15">
                        {app.applicantType === 'individual' ? <User className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Applicant</p>
                        <p className="text-sm font-semibold text-slate-200">
                          {app.applicantType === 'individual'
                            ? app.applicantUser?.name
                            : `${app.applicantTeam?.name} (Team)`}
                        </p>
                        <p className="text-xs text-slate-400">
                          Email: {app.applicantUser?.email} • Collab Score:{' '}
                          <span className="text-primary-400 font-semibold">
                            {app.applicantUser?.developerProfile?.collaborationScore || 100}/100
                          </span>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Proposal */}
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Proposal / Approach
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed bg-dark-900/30 p-3 rounded-xl border border-dark-800/40">
                      {app.proposal}
                    </p>
                  </div>

                  {/* Experience */}
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Relevant Experience
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed bg-dark-900/30 p-3 rounded-xl border border-dark-800/40">
                      {app.relevantExperience}
                    </p>
                  </div>
                </div>

                {/* Actions (for Client owner when pending) */}
                {isCompany && app.status === 'pending' && (
                  <div className="flex justify-end gap-3 pt-3 border-t border-dark-700/40">
                    <button
                      onClick={() => handleStatusUpdate(app._id, 'rejected')}
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 transition"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(app._id, 'accepted')}
                      className="rounded-xl bg-accent-600 px-4 py-2 text-xs font-bold text-white hover:bg-accent-700 transition"
                    >
                      Accept Proposal
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationsPage;
