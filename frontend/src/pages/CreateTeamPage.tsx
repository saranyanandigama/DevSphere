import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { createNewTeam, fetchMyTeam } from '../features/teams/teamSlice';
import { Users, Tag, ArrowLeft, AlertCircle, Eye, EyeOff } from 'lucide-react';

const CreateTeamPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { myTeam, isLoading, error } = useSelector((state: RootState) => state.teams);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchMyTeam());
  }, [dispatch]);

  useEffect(() => {
    if (myTeam) {
      navigate('/team-dashboard');
    }
  }, [myTeam, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Please enter a team name');
      return;
    }

    const primarySkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const teamData = {
      name: name.trim(),
      description: description.trim(),
      primarySkills,
      visibility
    };

    const resultAction = await dispatch(createNewTeam(teamData));
    if (createNewTeam.fulfilled.match(resultAction)) {
      navigate('/team-dashboard');
    } else {
      setFormError(resultAction.payload as string || 'Failed to create team');
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-2xl space-y-8">
        {/* Header */}
        <header className="flex items-center gap-4 border-b border-dark-700 pb-6">
          <Link
            to="/developer-dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-dark-900 border border-dark-800 text-slate-400 hover:text-slate-200 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Create a <span className="text-gradient">Team</span>
            </h1>
            <p className="text-sm text-slate-400">Auto-assemble a team, establish telemetry scores, and bid on high-budget contracts.</p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8 space-y-6">
          {/* Validation Feedback */}
          {(formError || error) && (
            <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-medium text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError || error}</span>
            </div>
          )}

          {/* Team Name */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Team Name
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Apex Cybernetic Solutions"
                className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Description / Core Mission
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Outline what kind of systems, features, or stacks your team focuses on..."
              className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 px-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
            />
          </div>

          {/* Core Skills */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Core Skills & Technologies (comma separated)
            </label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="e.g. Next.js, FastAPI, Docker, Kubernetes, AWS"
                className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-1.5 pl-1">
              Separate terms with commas to add skills badges for team indexing.
            </p>
          </div>

          {/* Visibility */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Privacy Settings
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setVisibility('public')}
                className={`flex items-center justify-center gap-2 rounded-xl py-3 border text-sm font-semibold transition ${
                  visibility === 'public'
                    ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                    : 'border-dark-700 bg-dark-900 text-slate-400 hover:bg-dark-800'
                }`}
              >
                <Eye className="h-4 w-4" /> Public Profile
              </button>
              <button
                type="button"
                onClick={() => setVisibility('private')}
                className={`flex items-center justify-center gap-2 rounded-xl py-3 border text-sm font-semibold transition ${
                  visibility === 'private'
                    ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                    : 'border-dark-700 bg-dark-900 text-slate-400 hover:bg-dark-800'
                }`}
              >
                <EyeOff className="h-4 w-4" /> Private (Hidden)
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full rounded-xl bg-primary-600 py-4 text-sm font-semibold text-white hover:bg-primary-700 transition disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Initializing Team...' : 'Initialize Team'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateTeamPage;
