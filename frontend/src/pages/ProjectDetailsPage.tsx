import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchProjectById, deleteProject } from '../features/projects/projectSlice';
import { fetchApplications, updateAppStatus } from '../features/applications/applicationSlice';
import ApplicationForm from '../components/ApplicationForm';
import {
  DollarSign,
  Calendar,
  Users,
  Briefcase,
  Clock,
  ArrowLeft,
  User,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Trash2
} from 'lucide-react';

const ProjectDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { currentProject, isLoading: isProjectLoading, error: projectError } = useSelector(
    (state: RootState) => state.projects
  );
  const { applications } = useSelector(
    (state: RootState) => state.applications
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const [showApplyForm, setShowApplyForm] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      dispatch(fetchProjectById(id));
      dispatch(fetchApplications());
    }
  }, [dispatch, id]);

  if (isProjectLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark-950 text-slate-100">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-10 w-10 animate-spin text-primary-500" />
          <p className="text-sm text-slate-400">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (projectError || !currentProject) {
    return (
      <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10 flex items-center justify-center">
        <div className="glass-card p-8 text-center max-w-md w-full space-y-4">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h3 className="text-xl font-bold">Project Not Found</h3>
          <p className="text-sm text-slate-400">{projectError || "We couldn't retrieve the project details."}</p>
          <Link
            to={user?.role === 'company' ? '/company-dashboard' : '/developer-dashboard'}
            className="inline-flex items-center gap-2 text-primary-400 font-semibold hover:text-primary-300 text-sm transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?._id === currentProject.client?._id;
  const isDeveloper = user?.role === 'developer';

  // Check if developer has already applied
  const myApplication = applications.find((app) => {
    const projId = typeof app.project === 'string' ? app.project : app.project?._id;
    return projId === currentProject._id;
  });

  // Filter applications received for this project (for the client owner)
  const projectApplications = applications.filter((app) => {
    const projId = typeof app.project === 'string' ? app.project : app.project?._id;
    return projId === currentProject._id;
  });

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      setActionError(null);
      const resultAction = await dispatch(deleteProject(currentProject._id));
      if (deleteProject.fulfilled.match(resultAction)) {
        navigate('/company-dashboard');
      } else {
        setActionError(resultAction.payload as string || 'Failed to delete project.');
      }
    }
  };

  const handleStatusUpdate = async (appId: string, status: 'pending' | 'in-review' | 'accepted' | 'rejected') => {
    setActionError(null);
    const resultAction = await dispatch(updateAppStatus({ id: appId, status }));
    if (updateAppStatus.rejected.match(resultAction)) {
      setActionError(resultAction.payload as string || 'Failed to update application status.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-500/10 border border-accent-500/20 px-3 py-1 text-xs font-semibold text-accent-400">
            <CheckCircle className="h-3.5 w-3.5" /> Accepted
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 border border-red-500/20 px-3 py-1 text-xs font-semibold text-red-400">
            <XCircle className="h-3.5 w-3.5" /> Rejected
          </span>
        );
      case 'in-review':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-500/10 border border-primary-500/20 px-3 py-1 text-xs font-semibold text-primary-400">
            <Clock className="h-3.5 w-3.5" /> In Review
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 text-xs font-semibold text-yellow-400">
            <Clock className="h-3.5 w-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Back Link */}
        <div className="flex items-center justify-between border-b border-dark-700/60 pb-4">
          <Link
            to={user?.role === 'company' ? '/company-dashboard' : '/projects'}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back to List
          </Link>

          {isOwner && (
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 text-xs font-bold text-red-400 transition"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Project
            </button>
          )}
        </div>

        {actionError && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-medium text-red-400 animate-fadeIn">
            <AlertCircle className="h-4 w-4" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Content Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Project details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 md:p-8 space-y-6">
              {/* Header */}
              <div>
                <span className="inline-flex items-center gap-1 rounded-md bg-dark-700 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                  <Briefcase className="h-3 w-3" /> {currentProject.category}
                </span>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-100">
                  {currentProject.title}
                </h1>
                <p className="text-xs text-slate-400 mt-2">
                  Published by <span className="text-slate-300 font-semibold">{currentProject.client?.name}</span>
                </p>
              </div>

              {/* Description */}
              <div className="border-t border-dark-700/60 pt-6 space-y-3">
                <h3 className="font-bold text-slate-200">Project Description</h3>
                <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                  {currentProject.description}
                </p>
              </div>

              {/* Skills */}
              <div className="border-t border-dark-700/60 pt-6 space-y-3">
                <h3 className="font-bold text-slate-200">Required Skills & Expertise</h3>
                <div className="flex flex-wrap gap-2">
                  {currentProject.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-primary-500/10 px-3 py-1 text-xs font-semibold text-primary-400 border border-primary-500/15"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Application Section (For Developers) */}
            {isDeveloper && (
              <div className="space-y-6 animate-fadeIn">
                {myApplication ? (
                  <div className="glass-card p-6 border-accent-500/25 bg-accent-500/5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-200">Your Application Status</h3>
                      {getStatusBadge(myApplication.status)}
                    </div>
                    <p className="text-xs text-slate-400">
                      You applied to this project on {new Date(myApplication.createdAt).toLocaleDateString()}.
                    </p>
                    <div className="border-t border-dark-700/60 pt-4 space-y-2">
                      <p className="text-xs font-bold uppercase text-slate-500">Proposal</p>
                      <p className="text-sm text-slate-300 italic">"{myApplication.proposal}"</p>
                    </div>
                  </div>
                ) : showApplyForm ? (
                  <ApplicationForm
                    projectId={currentProject._id}
                    projectTitle={currentProject.title}
                    onCancel={() => setShowApplyForm(false)}
                    onSuccess={() => {
                      setShowApplyForm(false);
                      dispatch(fetchApplications());
                    }}
                  />
                ) : (
                  <div className="glass-card p-6 text-center space-y-4">
                    <h3 className="font-bold text-slate-200">Interested in this project?</h3>
                    <p className="text-sm text-slate-400 max-w-md mx-auto">
                      Submit a detailed proposal explaining your technical approach, timeline, and pricing.
                    </p>
                    <button
                      onClick={() => setShowApplyForm(true)}
                      className="rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition"
                    >
                      Apply for Project
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Applications List (For Client Owner) */}
            {isOwner && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-200 border-b border-dark-700/60 pb-2">
                  Received Proposals ({projectApplications.length})
                </h3>

                {projectApplications.length === 0 ? (
                  <div className="glass-card p-8 text-center text-slate-400 text-sm">
                    No proposals submitted yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projectApplications.map((app) => (
                      <div key={app._id} className="glass-card p-6 space-y-4 border border-dark-700/50 hover:border-dark-600/50 transition">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 border border-primary-500/15">
                              {app.applicantType === 'individual' ? <User className="h-5 w-5" /> : <Users className="h-5 w-5" />}
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-200">
                                {app.applicantType === 'individual'
                                  ? app.applicantUser?.name
                                  : `${app.applicantTeam?.name} (Team)`}
                              </h4>
                              <p className="text-xs text-slate-400">
                                Collaboration Score:{' '}
                                <span className="text-primary-400 font-bold">
                                  {app.applicantUser?.developerProfile?.collaborationScore || 100}/100
                                </span>
                              </p>
                            </div>
                          </div>
                          <div className="self-start sm:self-center">
                            {getStatusBadge(app.status)}
                          </div>
                        </div>

                        <div className="border-t border-dark-700/40 pt-4 space-y-3">
                          <div>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                              Proposal Details
                            </span>
                            <p className="text-sm text-slate-300 leading-relaxed bg-dark-900/50 rounded-xl p-3 border border-dark-800">
                              {app.proposal}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                              Relevant Experience
                            </span>
                            <p className="text-sm text-slate-300 leading-relaxed bg-dark-900/50 rounded-xl p-3 border border-dark-800">
                              {app.relevantExperience}
                            </p>
                          </div>
                        </div>

                        {app.status === 'pending' && (
                          <div className="flex gap-3 justify-end pt-2 border-t border-dark-700/40">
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
            )}
          </div>

          {/* Right Column: Project stats card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card p-6 space-y-6">
              <h3 className="font-bold text-slate-200 border-b border-dark-700/60 pb-3">Contract Specifications</h3>

              {/* Stats Grid */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/10 text-accent-400 border border-accent-500/15">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Project Budget</p>
                    <p className="text-lg font-extrabold text-slate-100">
                      ${currentProject.budget.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 border border-primary-500/15">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Expected Duration</p>
                    <p className="text-sm font-bold text-slate-200">{currentProject.duration}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/15">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Apply Deadline</p>
                    <p className="text-sm font-bold text-slate-200">
                      {new Date(currentProject.deadline).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-400 border border-yellow-500/15">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Squad Size Needed</p>
                    <p className="text-sm font-bold text-slate-200">
                      {currentProject.teamSizeRequired} Developer{currentProject.teamSizeRequired > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="border-t border-dark-700/60 pt-4 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-500 uppercase">Project Status</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-semibold capitalize ${
                    currentProject.status === 'open'
                      ? 'bg-accent-500/10 text-accent-400 border border-accent-500/20'
                      : 'bg-slate-700/20 text-slate-400 border border-slate-700/30'
                  }`}
                >
                  {currentProject.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailsPage;
