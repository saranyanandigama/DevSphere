import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { createProject, clearProjectError } from '../features/projects/projectSlice';
import { Briefcase, DollarSign, Calendar, Users, Clock, AlertCircle, ArrowLeft, Tag } from 'lucide-react';

const CreateProjectPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state: RootState) => state.projects);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [duration, setDuration] = useState('');
  const [category, setCategory] = useState('');
  const [deadline, setDeadline] = useState('');
  const [teamSizeRequired, setTeamSizeRequired] = useState(1);
  const [skillsInput, setSkillsInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const categories = [
    'Web Development',
    'Mobile Apps',
    'AI / Machine Learning',
    'Design / UI-UX',
    'Blockchain / Web3',
    'DevOps / Cloud'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    dispatch(clearProjectError());

    // Basic validation
    if (!title.trim() || !description.trim() || !budget || !duration || !category || !deadline || !skillsInput.trim()) {
      setValidationError('Please fill in all required fields.');
      return;
    }

    const budgetVal = Number(budget);
    if (isNaN(budgetVal) || budgetVal < 0) {
      setValidationError('Budget must be a non-negative number.');
      return;
    }

    if (new Date(deadline) <= new Date()) {
      setValidationError('Deadline must be in the future.');
      return;
    }

    const requiredSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const projectData = {
      title,
      description,
      budget: budgetVal,
      duration,
      category,
      deadline,
      teamSizeRequired,
      requiredSkills
    };

    const resultAction = await dispatch(createProject(projectData));
    if (createProject.fulfilled.match(resultAction)) {
      navigate('/company-dashboard');
    } else {
      setValidationError(resultAction.payload as string || 'Failed to publish project.');
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 sm:p-10">
      <div className="mx-auto max-w-2xl space-y-8">
        {/* Header */}
        <header className="flex items-center gap-4 border-b border-dark-700 pb-6">
          <Link
            to="/company-dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-dark-900 border border-dark-800 text-slate-400 hover:text-slate-200 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Post a <span className="text-gradient">Project</span>
            </h1>
            <p className="text-sm text-slate-400">Describe your project requirements to assemble developer teams.</p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8 space-y-6">
          {/* Validation Feedback */}
          {(validationError || error) && (
            <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-medium text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{validationError || error}</span>
            </div>
          )}

          {/* Project Title */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Project Title
            </label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Build an Escrow-Split Team Contract Dashboard"
                className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder="Outline the scope, features, expected technical architecture, and milestones of the project..."
              className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 px-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 px-4 text-sm text-slate-100 focus:border-primary-500 focus:outline-none"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Budget ($ USD)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 5000"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Duration */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Duration
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g. 2 months"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Deadline
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Team Size */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Squad Size Required
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="number"
                  min={1}
                  value={teamSizeRequired}
                  onChange={(e) => setTeamSizeRequired(Number(e.target.value))}
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Required Skills */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Required Skills (comma separated)
            </label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="React, Node.js, TypeScript, Mongoose"
                className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-1.5 pl-1">
              Separate terms with commas to render skills badges correctly.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full rounded-xl bg-primary-600 py-4 text-sm font-semibold text-white hover:bg-primary-700 transition disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Publishing...' : 'Publish Project'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectPage;
