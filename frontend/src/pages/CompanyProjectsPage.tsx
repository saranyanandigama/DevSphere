import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchProjects } from '../features/projects/projectSlice';
import { fetchApplications } from '../features/applications/applicationSlice';
import { DollarSign, Calendar, Users, Briefcase, Plus, RefreshCw, AlertCircle } from 'lucide-react';

const CompanyProjectsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { projects, isLoading, error } = useSelector((state: RootState) => state.projects);
  const { applications } = useSelector((state: RootState) => state.applications);

  useEffect(() => {
    dispatch(fetchProjects({ myProjects: 'true' }));
    dispatch(fetchApplications());
  }, [dispatch]);

  const getAppCount = (projectId: string) => {
    return applications.filter((app) => {
      const projId = typeof app.project === 'string' ? app.project : app.project?._id;
      return projId === projectId;
    }).length;
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-accent-500/10 text-accent-400 border border-accent-500/20';
      case 'in-progress':
        return 'bg-primary-500/10 text-primary-400 border border-primary-500/20';
      case 'completed':
        return 'bg-slate-700/25 text-slate-300 border border-slate-700/40';
      default:
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-dark-700 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              <Link to="/company-dashboard" className="hover:text-primary-400 transition">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-slate-300">My Projects</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              My <span className="text-gradient">Projects</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">Manage and monitor the project posts you have published.</p>
          </div>

          <Link
            to="/projects/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition self-start sm:self-center"
          >
            <Plus className="h-4 w-4" /> Post Project
          </Link>
        </header>

        {/* Projects List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="h-10 w-10 animate-spin text-primary-500" />
            <p className="text-sm text-slate-400">Loading your projects...</p>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 rounded-xl bg-red-500/10 border border-red-500/20 p-6 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <h4 className="font-bold">Error Loading Projects</h4>
              <p className="text-xs mt-1 text-red-400/80">{error}</p>
            </div>
          </div>
        ) : projects.length === 0 ? (
          <div className="glass-card p-12 text-center max-w-md mx-auto space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-dark-800 border border-dark-700 text-slate-400 mx-auto">
              <Briefcase className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">No Projects Posted</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              You haven't posted any projects yet. Build collaborative contracts now by publishing a new project slot.
            </p>
            <Link
              to="/projects/create"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition"
            >
              Post a Project
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {projects.map((project) => {
              const appCount = getAppCount(project._id);
              return (
                <div
                  key={project._id}
                  className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-dark-700/50 hover:border-dark-600/50 transition duration-300"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="inline-flex items-center gap-1 rounded-md bg-dark-700 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                        {project.category}
                      </span>
                      <span className={`text-[10px] rounded-md px-2 py-0.5 font-bold uppercase ${getStatusStyle(project.status)}`}>
                        {project.status}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-100 hover:text-primary-400 transition">
                      <Link to={`/projects/${project._id}`}>{project.title}</Link>
                    </h3>

                    {/* Metadata */}
                    <div className="flex items-center gap-6 text-xs text-slate-400 flex-wrap">
                      <div className="flex items-center gap-1 font-bold text-slate-300">
                        <DollarSign className="h-4 w-4 text-accent-500" />
                        <span>${project.budget.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        <span>Team Size: {project.teamSizeRequired}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions / Metrics */}
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t border-dark-700/40 md:border-none pt-4 md:pt-0">
                    <div className="text-right">
                      <p className="text-[10px] uppercase font-bold text-slate-500">Proposals</p>
                      <p className="text-lg font-extrabold text-slate-200">{appCount}</p>
                    </div>
                    <Link
                      to={`/projects/${project._id}`}
                      className="rounded-xl border border-dark-700 hover:bg-dark-800 bg-dark-900 px-5 py-2.5 text-sm font-semibold text-slate-300 transition"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyProjectsPage;
