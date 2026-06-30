import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<'developer' | 'company' | 'admin'>;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useSelector((state: RootState) => state.auth);

  // While checking login session
  if (isLoading && !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark-950 text-slate-100">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-sm font-medium tracking-wide text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    // Redirect to login page
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // User does not have the correct role. Redirect based on role
    if (user.role === 'company') {
      return <Navigate to="/company-dashboard" replace />;
    } else {
      return <Navigate to="/developer-dashboard" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
