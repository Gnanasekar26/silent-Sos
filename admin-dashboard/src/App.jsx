import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';

// Layout pieces
import Sidebar from './components/Sidebar';
import Navbar  from './components/Navbar';

// Pages
import LoginPage     from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage     from './pages/UsersPage';
import AlertsMapPage from './pages/AlertsMapPage';
import SmsLogsPage   from './pages/SmsLogsPage';
import AnalyticsPage from './pages/AnalyticsPage';

import './App.css';

// ── Guard: redirects to /login if not authenticated ───────────────────────
function PrivateRoute({ children }) {
  const { isAuthenticated } = useAdminAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// ── Main shell with Sidebar + Navbar ──────────────────────────────────────
function AppShell({ children }) {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Navbar />
        <main style={{
          flex: 1,
          overflow: 'auto',
          padding: '24px 28px',
          background: 'var(--off-white)',
          animation: 'slide-up 0.3s ease',
        }}>
          {children}
        </main>
      </div>
    </div>
  );
}

// ── Root app ──────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected — all wrapped in AppShell */}
          <Route path="/" element={
            <PrivateRoute><AppShell><DashboardPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/dashboard" element={
            <PrivateRoute><AppShell><DashboardPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/users" element={
            <PrivateRoute><AppShell><UsersPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/alerts-map" element={
            <PrivateRoute><AppShell><AlertsMapPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/sms-logs" element={
            <PrivateRoute><AppShell><SmsLogsPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/analytics" element={
            <PrivateRoute><AppShell><AnalyticsPage /></AppShell></PrivateRoute>
          }/>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}