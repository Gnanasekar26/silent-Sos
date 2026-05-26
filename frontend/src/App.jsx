import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// ── Lazy-load pages for performance ──────────────────────────
const LandingPage      = lazy(() => import('./pages/LandingPage'));
const LoginPage        = lazy(() => import('./pages/LoginPage'));
const RegisterPage     = lazy(() => import('./pages/RegisterPage'));
const DashboardPage    = lazy(() => import('./pages/DashboardPage'));
const ContactsPage     = lazy(() => import('./pages/ContactsPage'));
const AlertHistoryPage = lazy(() => import('./pages/AlertHistoryPage'));

// ── Full-screen loader shown while a lazy page loads ─────────
const PageLoader = () => (
  <div className="page-loader">
    <div className="spinner" style={{ width: 48, height: 48, borderWidth: 4 }} />
    <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
      Loading…
    </p>
  </div>
);

// ── Layout wrapper: Navbar + page content ─────────────────────
// Only renders the Navbar when the user is logged in
const AppLayout = ({ children, showNav = true }) => (
  <>
    {showNav && <Navbar />}
    <div className={showNav ? 'page-wrapper' : ''}>
      {children}
    </div>
  </>
);

// ── Root App ─────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* ── Public routes (no navbar) ── */}
            <Route
              path="/"
              element={
                <AppLayout showNav={false}>
                  <LandingPage />
                </AppLayout>
              }
            />
            <Route
              path="/login"
              element={
                <AppLayout showNav={false}>
                  <LoginPage />
                </AppLayout>
              }
            />
            <Route
              path="/register"
              element={
                <AppLayout showNav={false}>
                  <RegisterPage />
                </AppLayout>
              }
            />

            {/* ── Protected routes (navbar shown) ── */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout showNav={true}>
                    <DashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/contacts"
              element={
                <ProtectedRoute>
                  <AppLayout showNav={true}>
                    <ContactsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <AppLayout showNav={true}>
                    <AlertHistoryPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* ── Catch-all redirect ── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}