import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PoliceAuthProvider, usePoliceAuth } from './context/PoliceAuthContext';

import Sidebar          from './components/Sidebar';
import Navbar           from './components/Navbar';
import LoginPage        from './pages/LoginPage';
import NearbyAlertsPage from './pages/NearbyAlertsPage';
import LiveTrackingPage from './pages/LiveTrackingPage';
import CaseHandlerPage  from './pages/CaseHandlerPage';
import ReportsPage      from './pages/ReportsPage';
import './App.css';

// ── Police Logo ───────────────────────────────────────────────────────────────
// Image stored at: public/police-logo.png
// size="sm" → sidebar/navbar  |  size="lg" → login page
export function PoliceLogo({ size = 'sm' }) {
  const isLg = size === 'lg';

  const FallbackIcon = () => (
    <div style={{
      width: isLg ? 90 : 36,
      height: isLg ? 90 : 36,
      minWidth: isLg ? 90 : 36,
      background: 'linear-gradient(135deg, #C62828 0%, #1565C0 100%)',
      borderRadius: isLg ? 22 : 10,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: isLg ? 42 : 18,
      boxShadow: isLg
        ? '0 0 40px rgba(198,40,40,0.5), 0 0 80px rgba(21,101,192,0.3)'
        : '0 0 12px rgba(198,40,40,0.4)',
    }}>🚔</div>
  );

  return (
    <div style={{
      display: 'flex',
      flexDirection: isLg ? 'column' : 'row',
      alignItems: 'center',
      gap: isLg ? 14 : 10,
    }}>
      {/* Logo image — falls back to icon if not found */}
      <img
        src="/police-logo.png"
        alt="Police Logo"
        style={{
          width: isLg ? 90 : 36,
          height: isLg ? 90 : 36,
          objectFit: 'contain',
          filter: isLg
            ? 'drop-shadow(0 0 20px rgba(198,40,40,0.6)) drop-shadow(0 0 40px rgba(21,101,192,0.4))'
            : 'drop-shadow(0 0 8px rgba(198,40,40,0.5))',
          display: 'block',
        }}
        onError={e => {
          e.target.style.display = 'none';
          e.target.nextElementSibling.style.display = 'flex';
        }}
      />
      {/* Fallback (hidden unless image fails) */}
      <div style={{ display: 'none' }}><FallbackIcon /></div>

      {/* Text label */}
      {isLg ? (
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontFamily: 'Teko, sans-serif',
            fontSize: 42, letterSpacing: '0.08em',
            color: 'var(--text-primary)', lineHeight: 1,
          }}>
            SILENT<span style={{ color: 'var(--red-bright)' }}>SOS</span>
          </div>
          <div style={{
            fontSize: 11, letterSpacing: '0.22em',
            color: 'var(--blue-light)', textTransform: 'uppercase',
            fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, marginTop: 5,
          }}>
            Police Response System
          </div>
          {/* Red–Blue divider */}
          <div style={{
            height: 3, marginTop: 12, borderRadius: 2,
            background: 'linear-gradient(90deg, var(--red) 0%, var(--red-bright) 45%, var(--blue-bright) 55%, var(--blue) 100%)',
          }}/>
        </div>
      ) : (
        <div>
          <div style={{
            fontFamily: 'Teko, sans-serif', fontSize: 20,
            letterSpacing: '0.08em', color: 'var(--text-primary)', lineHeight: 1,
          }}>
            SILENT<span style={{ color: 'var(--red-bright)' }}>SOS</span>
          </div>
          <div style={{
            fontSize: 9, letterSpacing: '0.18em',
            color: 'var(--red-light)', textTransform: 'uppercase',
            fontFamily: 'Rajdhani, sans-serif', fontWeight: 700,
          }}>
            Police Response
          </div>
        </div>
      )}
    </div>
  );
}

// ── Route guard ───────────────────────────────────────────────────────────────
function PrivateRoute({ children }) {
  const { isAuthenticated } = usePoliceAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// ── App shell ─────────────────────────────────────────────────────────────────
function AppShell({ children }) {
  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      <Sidebar />
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
        <Navbar />
        <main style={{
          flex:1, overflow:'auto',
          padding:'24px 28px',
          background:'var(--navy)',
          animation:'slide-up 0.3s ease',
        }}>
          {children}
        </main>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <PoliceAuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <PrivateRoute><AppShell><NearbyAlertsPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/nearby" element={
            <PrivateRoute><AppShell><NearbyAlertsPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/live-tracking" element={
            <PrivateRoute><AppShell><LiveTrackingPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/cases" element={
            <PrivateRoute><AppShell><CaseHandlerPage /></AppShell></PrivateRoute>
          }/>
          <Route path="/reports" element={
            <PrivateRoute><AppShell><ReportsPage /></AppShell></PrivateRoute>
          }/>

          <Route path="*" element={<Navigate to="/nearby" replace />} />
        </Routes>
      </BrowserRouter>
    </PoliceAuthProvider>
  );
}