import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchTeamById, clearActiveTeamProfile } from '../features/teams/teamSlice';
import {
  Users,
  Star,
  Zap,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Award,
  Activity,
  ExternalLink
} from 'lucide-react';

const TeamProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { activeTeamProfile, isLoading, error } = useSelector((state: RootState) => state.teams);

  useEffect(() => {
    if (id) {
      dispatch(fetchTeamById(id));
    }
    return () => {
      dispatch(clearActiveTeamProfile());
    };
  }, [dispatch, id]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark-950 text-slate-100">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-10 w-10 animate-spin text-primary-500" />
          <p className="text-sm text-slate-400">Loading squad profile...</p>
        </div>
      </div>
    );
  }

  if (error || !activeTeamProfile) {
    return (
      <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10 flex items-center justify-center">
        <div className="glass-card p-8 text-center max-w-md w-full space-y-4">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h3 className="text-xl font-bold">Squad Not Found</h3>
          <p className="text-sm text-slate-400">{error || "We couldn't retrieve the team profile."}</p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-primary-400 font-semibold hover:text-primary-300 text-sm transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Back Link */}
        <div className="flex items-center justify-between border-b border-dark-700/60 pb-4">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Project Board
          </Link>
        </div>

        {/* Profile Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Columns: Team Info, Members, and Projects */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 md:p-8 space-y-6">
              {/* Header */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-400 border border-primary-500/20 shadow-inner">
                  <Users className="h-7 w-7" />
                </div>
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">
                    {activeTeamProfile.name}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1.5">
                    Leader: <span className="text-slate-300 font-semibold">{activeTeamProfile.leader?.name}</span>
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="border-t border-dark-700/60 pt-6 space-y-3">
                <h3 className="font-bold text-slate-200">About Squad</h3>
                <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                  {activeTeamProfile.description || 'No description provided by team leader.'}
                </p>
              </div>

              {/* Skills */}
              {activeTeamProfile.primarySkills && activeTeamProfile.primarySkills.length > 0 && (
                <div className="border-t border-dark-700/60 pt-6 space-y-3">
                  <h3 className="font-bold text-slate-200">Featured Stack & Expertise</h3>
                  <div className="flex flex-wrap gap-2">
                    {activeTeamProfile.primarySkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-primary-500/10 px-3 py-1 text-xs font-semibold text-primary-400 border border-primary-500/15"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Member List */}
            <div className="glass-card p-6 md:p-8 space-y-6">
              <h3 className="text-lg font-bold text-slate-200 border-b border-dark-700/60 pb-2">
                Squad Members ({activeTeamProfile.members?.length || 0})
              </h3>
              <div className="space-y-4">
                {activeTeamProfile.members?.map((member) => {
                  const isMemberLeader = member._id === activeTeamProfile.leader?._id;
                  return (
                    <div
                      key={member._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-dark-700/50 bg-dark-900/20"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 border border-primary-500/15">
                          <Users className="h-5 w-5" />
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

                      <div className="flex items-center gap-3 justify-between sm:justify-end">
                        <span className="text-[10px] text-slate-400 font-medium">
                          Collab Score:{' '}
                          <span className="text-primary-400 font-bold">
                            {member.developerProfile?.collaborationScore || 100}/100
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Portfolio Projects */}
            <div className="glass-card p-6 md:p-8 space-y-6">
              <h3 className="text-lg font-bold text-slate-200 border-b border-dark-700/60 pb-2">Roster Projects</h3>
              {activeTeamProfile.portfolioProjects && activeTeamProfile.portfolioProjects.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {activeTeamProfile.portfolioProjects.map((project, idx) => (
                    <div key={idx} className="border border-dark-700/60 rounded-xl p-4 bg-dark-900/40 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-slate-200 flex items-center gap-2">
                          {project.title}
                          {project.link && (
                            <a href={project.link} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-primary-400 transition">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </h4>
                        <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{project.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-slate-400 text-sm">
                  No squad project portfolio listings registered yet.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Telemetry Specs & Custom Placeholders */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card p-6 space-y-6">
              <h3 className="font-bold text-slate-200 border-b border-dark-700/60 pb-3">Telemetry Scores</h3>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-400 border border-yellow-500/15">
                    <Star className="h-5 w-5 fill-yellow-400" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Squad Rating</p>
                    <p className="text-lg font-extrabold text-slate-100">
                      {activeTeamProfile.rating.toFixed(1)} / 5.0
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/10 text-accent-400 border border-accent-500/15">
                    <Zap className="h-5 w-5 fill-accent-400" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Project Success Rate</p>
                    <p className="text-sm font-bold text-slate-200">{activeTeamProfile.successRate}%</p>
                  </div>
                </div>

                {/* Placeholder Collaboration Score */}
                <div className="flex items-center gap-3 border-t border-dark-700/40 pt-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/15">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Squad Collab Index</p>
                    <p className="text-sm font-bold text-slate-200">92 / 100 <span className="text-[10px] font-normal text-slate-500">(Placeholder)</span></p>
                  </div>
                </div>

                {/* Placeholder Reputation */}
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/15">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500">Squad Reputation Tier</p>
                    <p className="text-sm font-bold text-slate-200">Elite Squad <span className="text-[10px] font-normal text-slate-500">(Placeholder)</span></p>
                  </div>
                </div>
              </div>

              <div className="border-t border-dark-700/60 pt-4 flex flex-col gap-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-500 uppercase">Privacy Visibility</span>
                  <span className="text-slate-300 capitalize">{activeTeamProfile.visibility}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-500 uppercase">Squad Status</span>
                  <span className="rounded-md bg-accent-500/10 text-accent-400 border border-accent-500/20 px-2.5 py-0.5 font-bold uppercase tracking-wider">
                    {activeTeamProfile.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamProfilePage;
