import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still checking localStorage on first load — show nothing
  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" style={{ width: 48, height: 48, borderWidth: 4 }} />
      </div>
    );
  }

  // Not logged in → send to /login, preserve the intended path
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}