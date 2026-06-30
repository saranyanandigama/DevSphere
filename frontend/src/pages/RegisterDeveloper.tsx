import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerDev, clearError } from '../features/auth/authSlice';
import { RootState, AppDispatch } from '../store';
import { User, Mail, Lock, Code, Github, Linkedin, Globe, AlertTriangle, X } from 'lucide-react';

const RegisterDeveloper: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [githubProfile, setGithubProfile] = useState('');
  const [linkedinProfile, setLinkedinProfile] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [validationError, setValidationError] = useState('');

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { isLoading, error, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/developer-dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newSkill = skillsInput.trim().replace(/,/g, '');
      if (newSkill && !skills.includes(newSkill)) {
        setSkills([...skills, newSkill]);
      }
      setSkillsInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!name || !email || !password) {
      setValidationError('Please fill in all required fields');
      return;
    }

    if (skills.length === 0) {
      setValidationError('Please add at least one skill to your profile');
      return;
    }

    dispatch(
      registerDev({
        name,
        email,
        password,
        skills,
        githubProfile,
        linkedinProfile,
        portfolioUrl
      })
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg space-y-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 shadow-lg shadow-primary-500/20">
            <span className="text-xl font-extrabold text-white">D</span>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white">
            Create <span className="text-gradient">Developer Account</span>
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Join the platform, find teammates, and build projects.
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card p-8 sm:p-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {(error || validationError) && (
              <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <p>{validationError || error}</p>
              </div>
            )}

            {/* Core Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-2">
                  <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-2">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-2">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Skills System */}
            <div>
              <label className="block text-sm font-semibold text-slate-300">
                Skills <span className="text-red-500">*</span>
                <span className="ml-2 text-xs font-normal text-slate-500">
                  (Press Enter or comma to add)
                </span>
              </label>
              <div className="relative mt-2">
                <Code className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                  placeholder="e.g. React, Node.js, Python"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none"
                />
              </div>
              {/* Display Skill Badges */}
              {skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="flex items-center gap-1.5 rounded-lg bg-primary-500/10 px-3 py-1 text-xs font-semibold text-primary-400 border border-primary-500/20"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="rounded-full p-0.5 hover:bg-primary-500/25 text-primary-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Links Section */}
            <div className="space-y-4 border-t border-dark-700 pt-6">
              <h3 className="text-sm font-bold text-slate-300">Professional Profile Links</h3>

              <div>
                <div className="relative">
                  <Github className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="url"
                    value={githubProfile}
                    onChange={(e) => setGithubProfile(e.target.value)}
                    placeholder="GitHub Profile URL"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="relative">
                  <Linkedin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="url"
                    value={linkedinProfile}
                    onChange={(e) => setLinkedinProfile(e.target.value)}
                    placeholder="LinkedIn Profile URL"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="Portfolio Website URL"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-500/25 transition hover:from-primary-700 hover:to-indigo-700 focus:outline-none disabled:opacity-50"
            >
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                'Create Developer Account'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-400 hover:text-primary-300 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterDeveloper;
