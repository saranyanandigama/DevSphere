import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe } from './features/auth/authSlice';
import { RootState, AppDispatch } from './store';

// Pages
import Login from './pages/Login';
import RegisterDeveloper from './pages/RegisterDeveloper';
import RegisterCompany from './pages/RegisterCompany';
import DeveloperDashboard from './pages/DeveloperDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import ProjectListPage from './pages/ProjectListPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import CreateProjectPage from './pages/CreateProjectPage';
import CompanyProjectsPage from './pages/CompanyProjectsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import CreateTeamPage from './pages/CreateTeamPage';
import TeamInvitationsPage from './pages/TeamInvitationsPage';
import TeamProfilePage from './pages/TeamProfilePage';
import TeamDashboard from './pages/TeamDashboard';

// Route Wrapper
import ProtectedRoute from './components/ProtectedRoute';

const App: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { token, isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(getMe());
    }
  }, [dispatch, token]);

  return (
    <Router>
      <Routes>
        {/* Public auth pathways */}
        <Route path="/login" element={<Login />} />
        <Route path="/register/developer" element={<RegisterDeveloper />} />
        <Route path="/register/company" element={<RegisterCompany />} />

        {/* Protected Dashboard pathways */}
        <Route
          path="/developer-dashboard"
          element={
            <ProtectedRoute allowedRoles={['developer']}>
              <DeveloperDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company-dashboard"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />

        {/* Project Pathways */}
        <Route
          path="/projects"
          element={
            <ProtectedRoute allowedRoles={['developer', 'company']}>
              <ProjectListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <ProtectedRoute allowedRoles={['developer', 'company']}>
              <ProjectDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/create"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CreateProjectPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/projects"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CompanyProjectsPage />
            </ProtectedRoute>
          }
        />

        {/* Applications Pathway */}
        <Route
          path="/applications"
          element={
            <ProtectedRoute allowedRoles={['developer', 'company']}>
              <ApplicationsPage />
            </ProtectedRoute>
          }
        />

        {/* Team Pathways */}
        <Route
          path="/teams/create"
          element={
            <ProtectedRoute allowedRoles={['developer']}>
              <CreateTeamPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teams/invitations"
          element={
            <ProtectedRoute allowedRoles={['developer']}>
              <TeamInvitationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teams/:id"
          element={
            <ProtectedRoute allowedRoles={['developer', 'company']}>
              <TeamProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team-dashboard"
          element={
            <ProtectedRoute allowedRoles={['developer']}>
              <TeamDashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch-all redirect */}
        <Route
          path="*"
          element={
            isAuthenticated ? (
              <Navigate to="/developer-dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
