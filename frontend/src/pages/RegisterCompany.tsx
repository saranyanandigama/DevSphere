import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerComp, clearError } from '../features/auth/authSlice';
import { RootState, AppDispatch } from '../store';
import { Building, Mail, Lock, FileText, Globe, AlertTriangle } from 'lucide-react';

const RegisterCompany: React.FC = () => {
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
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
      navigate('/company-dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!companyName || !email || !password) {
      setValidationError('Please fill in all required fields');
      return;
    }

    dispatch(
      registerComp({
        companyName,
        email,
        password,
        description,
        website
      })
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg space-y-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-accent-600 to-emerald-500 shadow-lg shadow-accent-500/20">
            <span className="text-xl font-extrabold text-white">C</span>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white">
            Create <span className="text-gradient">Client Account</span>
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Post projects, hire entire teams, and build products.
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-8 sm:p-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {(error || validationError) && (
              <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <p>{validationError || error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-2">
                  <Building className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Corp"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-accent-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Business Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-2">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@acme.com"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-accent-500 focus:outline-none"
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
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-accent-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Company Description
                </label>
                <div className="relative mt-2">
                  <FileText className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell us about your organization and typical projects..."
                    rows={3}
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-accent-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300">
                  Company Website URL
                </label>
                <div className="relative mt-2">
                  <Globe className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://acme.com"
                    className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-accent-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-600 to-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-accent-500/25 transition hover:from-accent-700 hover:to-emerald-700 focus:outline-none disabled:opacity-50"
            >
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                'Create Client Account'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent-500 hover:text-accent-400 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterCompany;
