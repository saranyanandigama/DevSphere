import React, { useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';

interface ProjectFiltersProps {
  onApplyFilters: (filters: Record<string, any>) => void;
}

const ProjectFilters: React.FC<ProjectFiltersProps> = ({ onApplyFilters }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [skills, setSkills] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilters({
      search,
      category,
      skills,
      minBudget,
      maxBudget
    });
  };

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setSkills('');
    setMinBudget('');
    setMaxBudget('');
    onApplyFilters({});
  };

  const categories = [
    'Web Development',
    'Mobile Apps',
    'AI / Machine Learning',
    'Design / UI-UX',
    'Blockchain / Web3',
    'DevOps / Cloud'
  ];

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 space-y-6">
      <div className="flex items-center gap-2 border-b border-dark-700/60 pb-3">
        <SlidersHorizontal className="h-5 w-5 text-primary-400" />
        <h3 className="font-bold text-slate-200">Filter Projects</h3>
      </div>

      {/* Search Input */}
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
          Search Keywords
        </label>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, descriptions..."
            className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 pl-9 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Select */}
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-2 block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 px-3 text-sm text-slate-100 focus:border-primary-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Required Skills */}
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
          Skills (comma separated)
        </label>
        <input
          type="text"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="e.g. React, Node, AWS"
          className="mt-2 block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
        />
      </div>

      {/* Budget Range */}
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Budget Range ($)
        </label>
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value)}
            placeholder="Min"
            className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
          />
          <input
            type="number"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="Max"
            className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-xl border border-dark-700 bg-dark-900 px-3 hover:bg-dark-800 transition text-slate-400"
          title="Reset filters"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
};

export default ProjectFilters;
