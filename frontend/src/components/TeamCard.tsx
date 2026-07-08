import React from 'react';
import { Link } from 'react-router-dom';
import { ITeam } from '../features/teams/teamSlice';
import { Users, Star, Zap, Eye, EyeOff } from 'lucide-react';

interface TeamCardProps {
  team: ITeam;
}

const TeamCard: React.FC<TeamCardProps> = ({ team }) => {
  return (
    <div className="glass-card hover:border-primary-500/40 transition duration-300 flex flex-col justify-between h-full p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-100 hover:text-primary-400 transition">
                <Link to={`/teams/${team._id}`}>{team.name}</Link>
              </h3>
              {team.visibility === 'private' ? (
                <span title="Private Team"><EyeOff className="h-4 w-4 text-slate-500" /></span>
              ) : (
                <span title="Public Team"><Eye className="h-4 w-4 text-slate-500" /></span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Led by <span className="text-slate-300 font-medium">{team.leader?.name}</span>
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
          {team.description || 'No description provided by team leader.'}
        </p>

        {/* Primary Skills */}
        {team.primarySkills && team.primarySkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {team.primarySkills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-primary-500/10 px-2 py-0.5 text-[10px] font-semibold text-primary-400 border border-primary-500/15"
              >
                {skill}
              </span>
            ))}
            {team.primarySkills.length > 4 && (
              <span className="text-xs text-slate-500 font-semibold self-center ml-1">
                +{team.primarySkills.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Meta Footer */}
      <div className="mt-6 border-t border-dark-700/60 pt-4 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
          <span className="font-bold text-slate-200">{team.rating.toFixed(1)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Zap className="h-4 w-4 text-accent-400 fill-accent-400" />
          <span className="font-bold text-slate-200">{team.successRate}% Success</span>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <Users className="h-4 w-4" />
          <span>{team.members?.length || 0} Member{team.members?.length !== 1 && 's'}</span>
        </div>
      </div>
    </div>
  );
};

export default TeamCard;
