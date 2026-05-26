import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', sub: 'System overview & live stats' },
  '/users': { title: 'Users', sub: 'Manage registered accounts' },
  '/alerts-map': { title: 'Alerts Map', sub: 'Live SOS locations' },
  '/sms-logs': { title: 'SMS Logs', sub: 'Delivery tracking & history' },
  '/analytics': { title: 'Analytics', sub: 'Charts, trends & reports' },
};

const MOCK_NOTIFS = [
  { id:1, type:'sos', text:'Priya K. triggered SOS in Anna Nagar', time:'2m ago', read:false },
  { id:2, type:'sos', text:'New SOS alert: Ravi M. — T. Nagar', time:'18m ago', read:false },
  { id:3, type:'user', text:'New user registered: Anjali V.', time:'1h ago', read:true },
  { id:4, type:'sms', text:'SMS delivery failure: +91 765 43 21098', time:'2h ago', read:true },
  { id:5, type:'system', text:'System backup completed successfully', time:'3h ago', read:true },
];

export default function Navbar() {
  const location = useLocation();
  const { admin, logout } = useAdminAuth();
  const [time, setTime] = useState(new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const page = PAGE_TITLES[location.pathname] || { title: 'Admin', sub: '' };
  const unread = notifs.filter(n => !n.read).length;

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));

  const notifIcon = (type) => ({ sos: '🚨', user: '👤', sms: '📱', system: '⚙️' }[type] || '🔔');

  return (
    <header style={{
      height: 64,
      background: 'white',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 28px',
      gap: 16,
      position: 'sticky',
      top: 0,
      zIndex: 90,
      boxShadow: '0 1px 12px rgba(198,40,40,0.06)',
      flexShrink: 0,
    }}>

      {/* ── Page title ── */}
      <div style={{ flex: 1 }}>
        <h1 style={{
          fontFamily: 'Bebas Neue',
          fontSize: 26,
          color: 'var(--text-primary)',
          letterSpacing: '0.04em',
          margin: 0,
          lineHeight: 1,
        }}>
          {page.title}
        </h1>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontWeight: 500 }}>
          {page.sub}
        </div>
      </div>

      {/* ── Live clock ── */}
      <div style={{
        fontFamily: 'JetBrains Mono',
        fontSize: 12,
        color: 'var(--red)',
        background: 'var(--red-muted)',
        padding: '6px 14px',
        borderRadius: 8,
        border: '1px solid var(--border-strong)',
        letterSpacing: '0.04em',
        display: 'flex',
        alignItems: 'center',
        gap: 7,
      }}>
        <div style={{ width: 6, height: 6, background: 'var(--red)', borderRadius: '50%', animation: 'blink 1.4s infinite' }}/>
        {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>

      {/* ── Separator ── */}
      <div style={{ width: 1, height: 28, background: 'var(--border)' }}/>

      {/* ── Notifications ── */}
      <div style={{ position: 'relative' }} ref={notifRef}>
        <button
          onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }}
          style={{
            position: 'relative',
            width: 38, height: 38,
            background: notifOpen ? 'var(--red-muted)' : 'transparent',
            border: '1.5px solid',
            borderColor: notifOpen ? 'var(--border-strong)' : 'var(--border)',
            borderRadius: 10,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.18s',
            color: 'var(--text-secondary)',
          }}
          onMouseEnter={e => { if(!notifOpen) { e.currentTarget.style.background='var(--red-muted)'; e.currentTarget.style.borderColor='var(--border-strong)'; }}}
          onMouseLeave={e => { if(!notifOpen) { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='var(--border)'; }}}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          {unread > 0 && (
            <span style={{
              position: 'absolute', top: -4, right: -4,
              width: 17, height: 17,
              background: 'var(--red)',
              borderRadius: '50%',
              fontSize: 9, fontWeight: 800,
              color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid white',
              animation: 'blink 1.5s infinite',
            }}>
              {unread}
            </span>
          )}
        </button>

        {/* Notifications dropdown */}
        {notifOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 10px)', right: 0,
            width: 340,
            background: 'white',
            borderRadius: 14,
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden',
            animation: 'slide-up 0.2s ease',
            zIndex: 200,
          }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: 17, letterSpacing: '0.05em' }}>Notifications</div>
              {unread > 0 && (
                <button onClick={markAllRead} style={{ fontSize: 11, color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                  Mark all read
                </button>
              )}
            </div>
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {notifs.map(n => (
                <div
                  key={n.id}
                  onClick={() => setNotifs(prev => prev.map(x => x.id === n.id ? {...x, read:true} : x))}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                    background: n.read ? 'white' : 'var(--red-muted)',
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--grey-100)'}
                  onMouseLeave={e => e.currentTarget.style.background = n.read ? 'white' : 'var(--red-muted)'}
                >
                  <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{notifIcon(n.type)}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: n.read ? 400 : 600, lineHeight: 1.4 }}>{n.text}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{n.time}</div>
                  </div>
                  {!n.read && <div style={{ width: 7, height: 7, background: 'var(--red)', borderRadius: '50%', flexShrink: 0, marginTop: 4 }}/>}
                </div>
              ))}
            </div>
            <div style={{ padding: '10px 16px', textAlign: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--red)', fontWeight: 600, cursor: 'pointer' }}>View all notifications</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Profile ── */}
      <div style={{ position: 'relative' }} ref={profileRef}>
        <button
          onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 9,
            background: profileOpen ? 'var(--red-muted)' : 'transparent',
            border: '1.5px solid',
            borderColor: profileOpen ? 'var(--border-strong)' : 'var(--border)',
            borderRadius: 10, padding: '5px 10px 5px 6px',
            cursor: 'pointer', transition: 'all 0.18s',
          }}
          onMouseEnter={e => { if(!profileOpen) { e.currentTarget.style.background='var(--red-muted)'; e.currentTarget.style.borderColor='var(--border-strong)'; }}}
          onMouseLeave={e => { if(!profileOpen) { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='var(--border)'; }}}
        >
          <div style={{
            width: 28, height: 28,
            background: 'linear-gradient(135deg, #C62828, #4A0E0E)',
            borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Bebas Neue', fontSize: 14, color: 'white',
          }}>
            {admin?.avatar || 'A'}
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>{admin?.name || 'Admin'}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{admin?.role || 'Super Admin'}</div>
          </div>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 2 }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {/* Profile dropdown */}
        {profileOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 10px)', right: 0,
            width: 200,
            background: 'white',
            borderRadius: 12,
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden',
            animation: 'slide-up 0.2s ease',
            zIndex: 200,
          }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', background: 'var(--red-muted)' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{admin?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--red)', fontWeight: 600 }}>{admin?.role}</div>
            </div>
            {[
              { icon:'👤', label:'My Profile' },
              { icon:'⚙️', label:'Settings' },
              { icon:'📋', label:'Activity Log' },
            ].map(item => (
              <button key={item.label} style={{
                width: '100%', padding: '10px 16px',
                background: 'none', border: 'none',
                display: 'flex', alignItems: 'center', gap: 10,
                fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer',
                textAlign: 'left', transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--grey-100)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <span>{item.icon}</span> {item.label}
              </button>
            ))}
            <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }}/>
            <button onClick={logout} style={{
              width: '100%', padding: '10px 16px',
              background: 'none', border: 'none',
              display: 'flex', alignItems: 'center', gap: 10,
              fontSize: 13, color: 'var(--red)', cursor: 'pointer',
              textAlign: 'left', fontWeight: 600, transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--red-muted)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}