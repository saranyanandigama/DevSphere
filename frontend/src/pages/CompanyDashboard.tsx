import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import { RootState } from '../store';
import { LogOut, Building, Mail, Globe } from 'lucide-react';

const CompanyDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="min-h-screen bg-dark-950 p-6 text-slate-100 sm:p-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="flex items-center justify-between border-b border-dark-700 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Client <span className="text-gradient">Dashboard</span></h1>
            <p className="text-sm text-slate-400">Post new projects and review applications from teams.</p>
          </div>
          <button
            onClick={() => dispatch(logout())}
            className="flex items-center gap-2 rounded-xl bg-dark-800 border border-dark-700 px-4 py-2 text-sm font-semibold hover:bg-dark-700 transition"
          >
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Company profile */}
          <div className="glass-card md:col-span-1 p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-500/10 text-accent-400 border border-accent-500/20">
                <Building className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-200">{user?.name}</h3>
                <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
              </div>
            </div>

            <div className="border-t border-dark-700 pt-4 space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">{user?.email}</span>
              </div>
              {user?.companyProfile?.website && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Globe className="h-4 w-4 shrink-0" />
                  <span className="truncate">{user.companyProfile.website}</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Hub */}
          <div className="glass-card md:col-span-2 p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-200">Action Hub</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 hover:border-primary-500/20 transition flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-200">Post Project</h4>
                  <p className="text-xs text-slate-400 mt-1">Publish a new contract spec to assemble teams.</p>
                </div>
                <Link
                  to="/projects/create"
                  className="mt-4 inline-flex items-center justify-center rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold hover:bg-primary-700 transition w-full text-center"
                >
                  Create Listing
                </Link>
              </div>

              <div className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 hover:border-primary-500/20 transition flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-200">My Listings</h4>
                  <p className="text-xs text-slate-400 mt-1">Manage and track your active projects.</p>
                </div>
                <Link
                  to="/company/projects"
                  className="mt-4 inline-flex items-center justify-center rounded-xl border border-dark-700 hover:bg-dark-800 bg-dark-900 px-4 py-2 text-xs font-semibold text-slate-300 transition w-full text-center"
                >
                  Manage Posts
                </Link>
              </div>

              <div className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 hover:border-primary-500/20 transition flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-200">Proposals</h4>
                  <p className="text-xs text-slate-400 mt-1">Review incoming developer applications.</p>
                </div>
                <Link
                  to="/applications"
                  className="mt-4 inline-flex items-center justify-center rounded-xl border border-dark-700 hover:bg-dark-800 bg-dark-900 px-4 py-2 text-xs font-semibold text-slate-300 transition w-full text-center"
                >
                  Review Apps
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;
