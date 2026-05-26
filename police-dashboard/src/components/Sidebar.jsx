import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { usePoliceAuth } from '../context/PoliceAuthContext';
import { PoliceLogo } from '../App';

const NAV = [
  {
    to: '/nearby',
    label: 'Nearby Alerts',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="3 11 22 2 13 21 11 13 3 11"/>
      </svg>
    ),
    alertBadge: true,
  },
  {
    to: '/live-tracking',
    label: 'Live Tracking',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="2"/>
        <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/>
      </svg>
    ),
  },
  {
    to: '/cases',
    label: 'Case Handler',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    to: '/reports',
    label: 'Reports',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6"  y1="20" x2="6"  y2="14"/>
      </svg>
    ),
  },
];

export default function Sidebar({ activeAlertCount = 0 }) {
  const [collapsed, setCollapsed] = useState(false);
  const { officer, logout } = usePoliceAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside style={{
      width: collapsed ? 68 : 236,
      minWidth: collapsed ? 68 : 236,
      height: '100vh',
      background: 'var(--surface)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)',
      borderRight: '1px solid var(--border)',
      boxShadow: '4px 0 24px rgba(0,0,0,0.3)',
      zIndex: 100,
      overflow: 'hidden',
      flexShrink: 0,
    }}>

      {/* ── Logo ── */}
      <div style={{
        height: 68,
        display: 'flex',
        alignItems: 'center',
        padding: collapsed ? '0 16px' : '0 18px',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        overflow: 'hidden',
      }}>
        {collapsed ? (
          /* Collapsed: just icon */
          <img
            src="/police-logo.png"
            alt="Logo"
            style={{ width:32, height:32, objectFit:'contain', filter:'drop-shadow(0 0 8px var(--red-glow))', flexShrink:0 }}
            onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
          />
        ) : (
          <PoliceLogo size="sm" />
        )}
        {/* Fallback icon when collapsed */}
        {collapsed && (
          <div style={{ display:'none', width:32, height:32, borderRadius:8, background:'linear-gradient(135deg,var(--red),var(--blue))', alignItems:'center', justifyContent:'center', fontSize:16 }}>🚔</div>
        )}
      </div>

      {/* ── Nav items ── */}
      <nav style={{
        flex: 1,
        padding: '14px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        overflowY: 'auto',
        overflowX: 'hidden',
      }}>
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            title={collapsed ? item.label : undefined}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              padding: collapsed ? '11px 15px' : '11px 14px',
              borderRadius: 10,
              textDecoration: 'none',
              color: isActive ? '#fff' : 'rgba(255,255,255,0.38)',
              background: isActive
                ? 'linear-gradient(90deg, var(--red) 0%, #8B0000 100%)'
                : 'transparent',
              boxShadow: isActive ? 'var(--shadow-red)' : 'none',
              transition: 'all 0.18s',
              position: 'relative',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              justifyContent: collapsed ? 'center' : 'flex-start',
            })}
            onMouseEnter={e => {
              if (!e.currentTarget.style.background.includes('linear-gradient(90deg, var(--red)')) {
                e.currentTarget.style.background = 'rgba(198,40,40,0.1)';
                e.currentTarget.style.color = 'rgba(255,255,255,0.75)';
              }
            }}
            onMouseLeave={e => {
              if (!e.currentTarget.style.background.includes('linear-gradient(90deg, var(--red)')) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'rgba(255,255,255,0.38)';
              }
            }}
          >
            <span style={{ flexShrink: 0 }}>{item.icon}</span>

            {!collapsed && (
              <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.02em', flex: 1 }}>
                {item.label}
              </span>
            )}

            {/* Active alert badge on Nearby Alerts */}
            {item.alertBadge && activeAlertCount > 0 && (
              <span style={{
                minWidth: 18, height: 18,
                background: collapsed ? 'var(--red)' : 'rgba(255,255,255,0.25)',
                borderRadius: 9,
                fontSize: 10, fontWeight: 800,
                color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: collapsed ? 'absolute' : 'static',
                top: collapsed ? 6 : 'auto',
                right: collapsed ? 6 : 'auto',
                animation: 'blink 1.4s infinite',
                padding: '0 4px',
              }}>
                {activeAlertCount}
              </span>
            )}
          </NavLink>
        ))}

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--border)', margin: '8px 4px' }}/>

        {/* Red–Blue gradient divider accent */}
        <div className="rb-divider" style={{ margin: '0 4px 8px', height: 2 }}/>
      </nav>

      {/* ── Collapse toggle ── */}
      <button
        onClick={() => setCollapsed(c => !c)}
        title={collapsed ? 'Expand' : 'Collapse'}
        style={{
          margin: '0 10px 8px',
          padding: '9px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          color: 'rgba(255,255,255,0.3)',
          cursor: 'pointer',
          fontSize: 12,
          display: 'flex', alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          gap: 8,
          fontFamily: 'Rajdhani, sans-serif',
          fontWeight: 600,
          letterSpacing: '0.04em',
          transition: 'all 0.18s',
          flexShrink: 0,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(198,40,40,0.1)'; e.currentTarget.style.color = 'var(--red-light)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {collapsed
            ? <><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></>
            : <><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></>
          }
        </svg>
        {!collapsed && 'Collapse'}
      </button>

      {/* ── Officer profile ── */}
      <div style={{
        padding: collapsed ? '14px 17px' : '14px 16px',
        borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'center',
        gap: 10, flexShrink: 0,
      }}>
        <div style={{
          width: 34, height: 34, minWidth: 34,
          background: 'linear-gradient(135deg, var(--red), var(--blue))',
          borderRadius: 9,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Teko, sans-serif', fontSize: 17, color: 'white',
          flexShrink: 0,
        }}>
          {officer?.name?.[0]?.toUpperCase() || '👮'}
        </div>

        {!collapsed && (
          <>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                {officer?.name || 'Officer'}
              </div>
              <div style={{ fontSize: 10, color: 'var(--blue-light)', letterSpacing:'0.06em', textTransform:'uppercase', fontWeight:700 }}>
                {officer?.role || 'Police'}
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              style={{
                background: 'none', border: 'none',
                color: 'rgba(255,255,255,0.3)', cursor: 'pointer',
                padding: 6, borderRadius: 7, flexShrink: 0,
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--red-muted)'; e.currentTarget.style.color = 'var(--red-light)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}