import React from 'react';
import { Link } from 'react-router-dom';
import { IProject } from '../features/projects/projectSlice';
import { DollarSign, Calendar, Users, Briefcase } from 'lucide-react';

interface ProjectCardProps {
  project: IProject;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const formattedDeadline = new Date(project.deadline).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="glass-card hover:border-primary-500/40 transition duration-300 flex flex-col justify-between h-full p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-dark-700 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
              <Briefcase className="h-3 w-3" /> {project.category}
            </span>
            <h3 className="mt-2 text-xl font-bold text-slate-100 hover:text-primary-400 transition">
              <Link to={`/projects/${project._id}`}>{project.title}</Link>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Posted by <span className="text-slate-300 font-medium">{project.client?.name}</span>
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
          {project.description}
        </p>

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 pt-2">
          {project.requiredSkills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-primary-500/10 px-2 py-0.5 text-xs font-medium text-primary-400 border border-primary-500/15"
            >
              {skill}
            </span>
          ))}
          {project.requiredSkills.length > 4 && (
            <span className="text-xs text-slate-500 font-semibold self-center ml-1">
              +{project.requiredSkills.length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Meta Footer */}
      <div className="mt-6 border-t border-dark-700/60 pt-4 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1.5 font-bold text-slate-200">
          <DollarSign className="h-4 w-4 text-accent-500" />
          <span>${project.budget.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          <span>Due: {formattedDeadline}</span>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <Users className="h-3.5 w-3.5" />
          <span>Size: {project.teamSizeRequired}</span>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
