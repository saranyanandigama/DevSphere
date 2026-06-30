import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../features/auth/authSlice';
import { RootState, AppDispatch } from '../store';
import { Lock, Mail, AlertTriangle, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { isLoading, error, isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'company') {
        navigate('/company-dashboard');
      } else {
        navigate('/developer-dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !password) {
      setValidationError('Please fill in all fields');
      return;
    }

    dispatch(loginUser({ email, password }));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Logo Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 shadow-lg shadow-primary-500/20">
            <span className="text-xl font-extrabold text-white">D</span>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Welcome to <span className="text-gradient">DevSphere</span>
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Securely log in to collaborate, build, and deploy.
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card p-8 sm:p-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {(error || validationError) && (
              <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <p>{validationError || error}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-300">
                Email Address
              </label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300">
                Password
              </label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 transition focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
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
                <>
                  Sign In <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Registrations Routes */}
          <div className="mt-8 border-t border-dark-700 pt-6 text-center text-sm text-slate-400">
            Don't have an account?
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-4">
              <Link
                to="/register/developer"
                className="font-semibold text-primary-400 hover:text-primary-300 hover:underline"
              >
                Register as Developer
              </Link>
              <span className="hidden sm:inline text-dark-600">|</span>
              <Link
                to="/register/company"
                className="font-semibold text-accent-500 hover:text-accent-400 hover:underline"
              >
                Register as Client
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
