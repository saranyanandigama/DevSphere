import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import { RootState } from '../store';
import { LogOut, User, Code, Mail } from 'lucide-react';

const DeveloperDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="min-h-screen bg-dark-950 p-6 text-slate-100 sm:p-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="flex items-center justify-between border-b border-dark-700 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Developer <span className="text-gradient">Dashboard</span></h1>
            <p className="text-sm text-slate-400">Manage your profile, team invitations, and applications.</p>
          </div>
          <button
            onClick={() => dispatch(logout())}
            className="flex items-center gap-2 rounded-xl bg-dark-800 border border-dark-700 px-4 py-2 text-sm font-semibold hover:bg-dark-700 transition"
          >
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Profile overview */}
          <div className="glass-card md:col-span-1 p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 border border-primary-500/20">
                <User className="h-6 w-6" />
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
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Code className="h-4 w-4 shrink-0" />
                <span>Score: {user?.developerProfile?.collaborationScore}/100</span>
              </div>
            </div>
          </div>

          {/* Action Hub */}
          <div className="glass-card md:col-span-2 p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-200">Action Hub</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Browse Projects */}
              <div className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 hover:border-primary-500/20 transition flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-200">Browse Projects</h4>
                  <p className="text-xs text-slate-400 mt-1">Explore open project opportunities matching your skillset.</p>
                </div>
                <Link
                  to="/projects"
                  className="mt-4 inline-flex items-center justify-center rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold hover:bg-primary-700 transition w-full text-center"
                >
                  Browse Opportunities
                </Link>
              </div>

              {/* My Applications */}
              <div className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 hover:border-primary-500/20 transition flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-200">My Applications</h4>
                  <p className="text-xs text-slate-400 mt-1">Track the review status of your active proposals.</p>
                </div>
                <Link
                  to="/applications"
                  className="mt-4 inline-flex items-center justify-center rounded-xl border border-dark-700 hover:bg-dark-800 bg-dark-900 px-4 py-2 text-xs font-semibold text-slate-300 transition w-full text-center"
                >
                  View Applications
                </Link>
              </div>

              {/* My Squad */}
              <div className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 hover:border-primary-500/20 transition flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-200">My Squad</h4>
                  <p className="text-xs text-slate-400 mt-1">Manage team members, ratings, or assemble a team.</p>
                </div>
                <Link
                  to="/team-dashboard"
                  className="mt-4 inline-flex items-center justify-center rounded-xl border border-dark-700 hover:bg-dark-800 bg-dark-900 px-4 py-2 text-xs font-semibold text-slate-300 transition w-full text-center"
                >
                  Manage Squad
                </Link>
              </div>

              {/* Team Invitations */}
              <div className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 hover:border-primary-500/20 transition flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-200">Team Invitations</h4>
                  <p className="text-xs text-slate-400 mt-1">View pending invitations to join other developer teams.</p>
                </div>
                <Link
                  to="/teams/invitations"
                  className="mt-4 inline-flex items-center justify-center rounded-xl border border-dark-700 hover:bg-dark-800 bg-dark-900 px-4 py-2 text-xs font-semibold text-slate-300 transition w-full text-center"
                >
                  View Invites
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperDashboard;
