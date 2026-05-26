import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
      </svg>
    ),
  },
  {
    to: '/users',
    label: 'Users',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    badge: null,
  },
  {
    to: '/alerts-map',
    label: 'Alerts Map',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="3 11 22 2 13 21 11 13 3 11"/>
      </svg>
    ),
    badge: 3,
    badgePulse: true,
  },
  {
    to: '/sms-logs',
    label: 'SMS Logs',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    to: '/analytics',
    label: 'Analytics',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  return (
    <aside style={{
      width: collapsed ? 68 : 228,
      minWidth: collapsed ? 68 : 228,
      height: '100vh',
      background: '#110808',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)',
      borderRight: '1px solid rgba(198,40,40,0.18)',
      boxShadow: '4px 0 32px rgba(0,0,0,0.22)',
      zIndex: 100,
      overflow: 'hidden',
    }}>

      {/* ── Logo ── */}
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        padding: collapsed ? '0 17px' : '0 20px',
        gap: 12,
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        flexShrink: 0,
      }}>
        <div style={{
          width: 32, height: 32, minWidth: 32,
          background: 'linear-gradient(135deg, #C62828, #8E1A1A)',
          borderRadius: 9,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16,
          boxShadow: '0 0 18px rgba(198,40,40,0.45)',
        }}>🆘</div>

        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <div style={{
              fontFamily: 'Bebas Neue', fontSize: 20, letterSpacing: '0.08em',
              color: 'white', lineHeight: 1, whiteSpace: 'nowrap',
            }}>SilentSOS</div>
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700 }}>
              Admin Control
            </div>
          </div>
        )}
      </div>

      {/* ── Nav items ── */}
      <nav style={{ flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 3, overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV_ITEMS.map(item => (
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
              color: isActive ? '#fff' : 'rgba(255,255,255,0.42)',
              background: isActive
                ? 'linear-gradient(90deg, rgba(198,40,40,0.95), rgba(142,26,26,0.9))'
                : 'transparent',
              boxShadow: isActive ? '0 4px 18px rgba(198,40,40,0.32)' : 'none',
              transition: 'all 0.18s',
              position: 'relative',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              justifyContent: collapsed ? 'center' : 'flex-start',
            })}
            onMouseEnter={e => {
              if (!e.currentTarget.style.background.includes('gradient(90deg, rgba(198')) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.color = 'rgba(255,255,255,0.8)';
              }
            }}
            onMouseLeave={e => {
              if (!e.currentTarget.style.background.includes('gradient(90deg, rgba(198')) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'rgba(255,255,255,0.42)';
              }
            }}
          >
            <span style={{ flexShrink: 0 }}>{item.icon}</span>

            {!collapsed && (
              <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.01em' }}>
                {item.label}
              </span>
            )}

            {/* Badge */}
            {item.badge && (
              <span style={{
                marginLeft: collapsed ? 0 : 'auto',
                minWidth: 18, height: 18,
                background: '#C62828',
                borderRadius: 9,
                fontSize: 10, fontWeight: 800,
                color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: collapsed ? 'absolute' : 'static',
                top: collapsed ? 8 : 'auto',
                right: collapsed ? 8 : 'auto',
                animation: item.badgePulse ? 'blink 1.5s infinite' : 'none',
                boxShadow: '0 0 8px rgba(198,40,40,0.6)',
              }}>
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '8px 4px' }}/>

        {/* Settings */}
        <button
          title={collapsed ? 'Settings' : undefined}
          style={{
            display: 'flex', alignItems: 'center', gap: 11,
            padding: collapsed ? '11px 15px' : '11px 14px',
            background: 'transparent', border: 'none',
            color: 'rgba(255,255,255,0.35)', borderRadius: 10,
            cursor: 'pointer', fontSize: 13, fontWeight: 600,
            justifyContent: collapsed ? 'center' : 'flex-start',
            transition: 'all 0.18s', whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.35)'; }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
          </svg>
          {!collapsed && 'Settings'}
        </button>
      </nav>

      {/* ── Collapse toggle ── */}
      <button
        onClick={() => setCollapsed(c => !c)}
        style={{
          margin: '8px 10px',
          padding: '9px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 10,
          color: 'rgba(255,255,255,0.3)',
          cursor: 'pointer',
          fontSize: 12,
          display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
          gap: 8, fontWeight: 600, letterSpacing: '0.03em',
          transition: 'all 0.18s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; }}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {collapsed
            ? <><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></>
            : <><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></>
          }
        </svg>
        {!collapsed && 'Collapse'}
      </button>

      {/* ── User profile ── */}
      <div style={{
        padding: collapsed ? '14px 17px' : '14px 16px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center',
        gap: 10, flexShrink: 0,
      }}>
        <div style={{
          width: 34, height: 34, minWidth: 34,
          background: 'linear-gradient(135deg, #C62828, #4A0E0E)',
          borderRadius: 9,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Bebas Neue', fontSize: 17, color: 'white',
          flexShrink: 0,
        }}>
          {admin?.avatar || 'A'}
        </div>

        {!collapsed && (
          <>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {admin?.name || 'Admin'}
              </div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.04em' }}>
                {admin?.role || 'Super Admin'}
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              style={{
                background: 'none', border: 'none',
                color: 'rgba(255,255,255,0.3)', cursor: 'pointer',
                padding: 6, borderRadius: 7, flexShrink: 0,
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(198,40,40,0.25)'; e.currentTarget.style.color = '#EF5350'; }}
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