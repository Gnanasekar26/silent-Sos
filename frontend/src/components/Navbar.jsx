import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/dashboard', label: '🏠 Dashboard' },
  { to: '/contacts',  label: '👥 Contacts'  },
  { to: '/history',   label: '📋 History'   },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <>
      <nav className="navbar">
        {/* ── Brand ── */}
        <NavLink to="/dashboard" className="navbar-brand">
          <div className="brand-dot" />
          SILENT<span style={{ color: 'var(--gray-700)' }}>SOS</span>
        </NavLink>

        {/* ── Desktop links ── */}
        <div className="navbar-nav" style={{ display: 'flex' }}>
          {NAV_LINKS.map(l => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </div>

        {/* ── User area ── */}
        <div className="nav-user" style={{ position: 'relative' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.name}
          </div>

          {/* Avatar + dropdown */}
          <div className="nav-avatar" onClick={() => setDropOpen(p => !p)} title="Account">
            {initials}
          </div>

          {dropOpen && (
            <>
              {/* Backdrop */}
              <div style={{ position: 'fixed', inset: 0, zIndex: 98 }} onClick={() => setDropOpen(false)} />
              {/* Dropdown */}
              <div style={{
                position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                background: 'var(--white)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
                minWidth: 200, zIndex: 99, overflow: 'hidden',
                animation: 'scaleIn 0.18s ease',
              }}>
                {/* User info */}
                <div style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border)', background: 'var(--red-50)' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{user?.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>📱 {user?.phone}</div>
                </div>

                {/* Links */}
                {NAV_LINKS.map(l => (
                  <NavLink key={l.to} to={l.to} onClick={() => setDropOpen(false)}
                    style={{ display: 'block', padding: '0.65rem 1rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    {l.label}
                  </NavLink>
                ))}

                <div style={{ borderTop: '1px solid var(--border)' }}>
                  <button onClick={handleLogout}
                    style={{ width: '100%', padding: '0.65rem 1rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 700, color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', transition: 'background 0.15s', display: 'block' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--red-50)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    🚪 Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ── Mobile hamburger ── */}
        <button className="btn btn-ghost btn-sm"
          style={{ display: 'none', marginLeft: '0.5rem' }}
          id="mobile-menu-btn"
          onClick={() => setMenuOpen(p => !p)}>
          {menuOpen ? '✕' : '☰'}
        </button>
      </nav>

      {/* ── Mobile menu ── */}
      {menuOpen && (
        <div style={{
          position: 'fixed', top: 'var(--navbar-height)', left: 0, right: 0,
          background: 'var(--white)', borderBottom: '2px solid var(--red-100)',
          zIndex: 99, padding: '0.5rem',
          animation: 'fadeSlideUp 0.2s ease',
        }}>
          {NAV_LINKS.map(l => (
            <NavLink key={l.to} to={l.to} onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              style={{ display: 'block', padding: '0.75rem 1rem' }}>
              {l.label}
            </NavLink>
          ))}
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}
            style={{ width: '100%', textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--danger)' }}>
            🚪 Logout
          </button>
        </div>
      )}

      {/* ── Mobile CSS override ── */}
      <style>{`
        @media (max-width: 640px) {
          .navbar-nav { display: none !important; }
          #mobile-menu-btn { display: flex !important; }
          .nav-user > div:first-child { display: none; }
        }
      `}</style>
    </>
  );
}