import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchProjects } from '../features/projects/projectSlice';
import ProjectCard from '../components/ProjectCard';
import ProjectFilters from '../components/ProjectFilters';
import { Briefcase, AlertCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProjectListPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { projects, isLoading, error } = useSelector((state: RootState) => state.projects);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchProjects({}));
  }, [dispatch]);

  const handleApplyFilters = (filters: Record<string, any>) => {
    dispatch(fetchProjects(filters));
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Navigation / Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-dark-700 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              <Link to={user?.role === 'company' ? '/company-dashboard' : '/developer-dashboard'} className="hover:text-primary-400 transition">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-slate-300">Browse Projects</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Explore <span className="text-gradient">Projects</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Find open contracts and apply individually or assembly-assembled as a squad.
            </p>
          </div>

          {user?.role === 'company' && (
            <Link
              to="/projects/create"
              className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition self-start sm:self-center"
            >
              Post a Project
            </Link>
          )}
        </header>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <ProjectFilters onApplyFilters={handleApplyFilters} />
          </div>

          {/* Projects List Grid */}
          <div className="lg:col-span-3 space-y-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <RefreshCw className="h-10 w-10 animate-spin text-primary-500" />
                <p className="text-sm text-slate-400">Loading opportunities...</p>
              </div>
            ) : error ? (
              <div className="flex items-center gap-3 rounded-xl bg-red-500/10 border border-red-500/20 p-6 text-sm text-red-400">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <div>
                  <h4 className="font-bold">Error Fetching Projects</h4>
                  <p className="text-xs text-red-400/80 mt-1">{error}</p>
                </div>
              </div>
            ) : projects.length === 0 ? (
              <div className="glass-card p-12 text-center max-w-xl mx-auto space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-dark-800 border border-dark-700 text-slate-400 mx-auto">
                  <Briefcase className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-200">No Projects Found</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  We couldn't find any projects matching your current filters. Try resetting the filters or broadening your keyword searches.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {projects.map((project) => (
                  <div key={project._id} className="h-full">
                    <ProjectCard project={project} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectListPage;
