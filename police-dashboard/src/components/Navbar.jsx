import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePoliceAuth } from '../context/PoliceAuthContext';

const PAGE_META = {
  '/nearby':       { title: 'Nearby Alerts',  sub: 'Active SOS alerts in your area' },
  '/live-tracking':{ title: 'Live Tracking',   sub: 'Real-time victim locations' },
  '/cases':        { title: 'Case Handler',    sub: 'Accept, dispatch & resolve cases' },
  '/reports':      { title: 'Reports',         sub: 'Download PDF case reports' },
};

const MOCK_NOTIFS = [
  { id:1, type:'sos',  text:'New SOS triggered — Harini at Anna Nagar', time:'Just now', read:false },
  { id:2, type:'sos',  text:'SOS Alert — victim needs help at Adyar',   time:'5m ago',  read:false },
  { id:3, type:'case', text:'Case #C2713E marked resolved',              time:'22m ago', read:true  },
];

export default function Navbar() {
  const location   = useLocation();
  const navigate   = useNavigate();
  const { officer, logout } = usePoliceAuth();
  const [time,         setTime]         = useState(new Date());
  const [notifOpen,    setNotifOpen]    = useState(false);
  const [profileOpen,  setProfileOpen]  = useState(false);
  const [notifs,       setNotifs]       = useState(MOCK_NOTIFS);
  const notifRef   = useRef(null);
  const profileRef = useRef(null);

  const page   = PAGE_META[location.pathname] || { title: 'Dashboard', sub: '' };
  const unread = notifs.filter(n => !n.read).length;

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header style={{
      height: 64,
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 28px',
      gap: 16,
      position: 'sticky',
      top: 0,
      zIndex: 90,
      boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
      flexShrink: 0,
    }}>

      {/* ── Page title ── */}
      <div style={{ flex: 1 }}>
        <h1 style={{
          fontFamily: 'Teko, sans-serif',
          fontSize: 28, color: 'var(--text-primary)',
          letterSpacing: '0.06em', margin: 0, lineHeight: 1,
        }}>
          {page.title}
        </h1>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1, fontFamily:'Rajdhani,sans-serif' }}>
          {page.sub}
        </div>
      </div>

      {/* ── Siren clock ── */}
      <div style={{
        fontFamily: 'JetBrains Mono',
        fontSize: 12,
        color: 'var(--red-light)',
        background: 'var(--red-muted)',
        padding: '6px 14px',
        borderRadius: 8,
        border: '1px solid rgba(198,40,40,0.3)',
        letterSpacing: '0.04em',
        display: 'flex', alignItems: 'center', gap: 7,
      }}>
        <div className="siren-dot" style={{ width:7, height:7 }}/>
        {time.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}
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
            borderColor: notifOpen ? 'rgba(198,40,40,0.4)' : 'var(--border)',
            borderRadius: 10,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-secondary)',
            transition: 'all 0.18s',
          }}
          onMouseEnter={e => { if (!notifOpen) { e.currentTarget.style.background='var(--red-muted)'; e.currentTarget.style.borderColor='rgba(198,40,40,0.4)'; } }}
          onMouseLeave={e => { if (!notifOpen) { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='var(--border)'; } }}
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
              fontSize: 9, fontWeight: 800, color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--surface)',
              animation: 'blink 1.5s infinite',
            }}>
              {unread}
            </span>
          )}
        </button>

        {notifOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 10px)', right: 0,
            width: 340, background: 'var(--surface-2)',
            borderRadius: 14, border: '1px solid var(--border)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            overflow: 'hidden', animation: 'slide-up 0.2s ease', zIndex: 200,
          }}>
            <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ fontFamily:'Teko,sans-serif', fontSize:18, letterSpacing:'0.06em' }}>Alerts</div>
              {unread > 0 && (
                <button onClick={markAllRead} style={{ fontSize:11, color:'var(--blue-light)', background:'none', border:'none', cursor:'pointer', fontWeight:700 }}>
                  Mark all read
                </button>
              )}
            </div>
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {notifs.map(n => (
                <div key={n.id}
                  onClick={() => setNotifs(prev => prev.map(x => x.id===n.id ? {...x,read:true} : x))}
                  style={{
                    padding: '12px 16px', borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                    background: n.read ? 'transparent' : 'rgba(198,40,40,0.06)',
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background='var(--surface-3)'}
                  onMouseLeave={e => e.currentTarget.style.background= n.read?'transparent':'rgba(198,40,40,0.06)'}
                >
                  <span style={{ fontSize:18, flexShrink:0, marginTop:1 }}>
                    {n.type === 'sos' ? '🚨' : '📋'}
                  </span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, color:'var(--text-primary)', fontWeight:n.read?400:600, lineHeight:1.4 }}>{n.text}</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:3 }}>{n.time}</div>
                  </div>
                  {!n.read && <div style={{ width:7, height:7, background:'var(--red)', borderRadius:'50%', flexShrink:0, marginTop:5 }}/>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Officer profile ── */}
      <div style={{ position: 'relative' }} ref={profileRef}>
        <button
          onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 9,
            background: profileOpen ? 'var(--red-muted)' : 'transparent',
            border: '1.5px solid', borderColor: profileOpen ? 'rgba(198,40,40,0.4)' : 'var(--border)',
            borderRadius: 10, padding: '5px 10px 5px 6px',
            cursor: 'pointer', transition: 'all 0.18s',
          }}
          onMouseEnter={e => { if (!profileOpen) { e.currentTarget.style.background='var(--red-muted)'; e.currentTarget.style.borderColor='rgba(198,40,40,0.4)'; } }}
          onMouseLeave={e => { if (!profileOpen) { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='var(--border)'; } }}
        >
          <div style={{
            width: 28, height: 28,
            background: 'linear-gradient(135deg, var(--red), var(--blue))',
            borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Teko, sans-serif', fontSize: 15, color: 'white',
          }}>
            {officer?.name?.[0]?.toUpperCase() || '👮'}
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize:12, fontWeight:700, color:'var(--text-primary)', lineHeight:1.2 }}>{officer?.name || 'Officer'}</div>
            <div style={{ fontSize:10, color:'var(--blue-light)', fontWeight:700, letterSpacing:'0.04em' }}>{officer?.role || 'Police'}</div>
          </div>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft:2 }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {profileOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 10px)', right: 0,
            width: 200, background: 'var(--surface-2)',
            borderRadius: 12, border: '1px solid var(--border)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            overflow: 'hidden', animation: 'slide-up 0.2s ease', zIndex: 200,
          }}>
            <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border)', background:'var(--red-muted)' }}>
              <div style={{ fontSize:13, fontWeight:700, color:'var(--text-primary)' }}>{officer?.name}</div>
              <div style={{ fontSize:11, color:'var(--blue-light)', fontWeight:700 }}>{officer?.role}</div>
              <div style={{ fontSize:10, color:'var(--text-muted)', marginTop:2, fontFamily:'JetBrains Mono' }}>{officer?.phone}</div>
            </div>
            {[{ icon:'👮', label:'My Profile' }, { icon:'⚙️', label:'Settings' }].map(item => (
              <button key={item.label} style={{
                width:'100%', padding:'10px 16px',
                background:'none', border:'none',
                display:'flex', alignItems:'center', gap:10,
                fontSize:13, color:'var(--text-secondary)', cursor:'pointer',
                textAlign:'left', transition:'background 0.15s',
                fontFamily:'Rajdhani,sans-serif', fontWeight:600,
              }}
              onMouseEnter={e => e.currentTarget.style.background='var(--surface-3)'}
              onMouseLeave={e => e.currentTarget.style.background='none'}
              >
                <span>{item.icon}</span> {item.label}
              </button>
            ))}
            <div style={{ height:1, background:'var(--border)', margin:'4px 0' }}/>
            <button onClick={handleLogout} style={{
              width:'100%', padding:'10px 16px',
              background:'none', border:'none',
              display:'flex', alignItems:'center', gap:10,
              fontSize:13, color:'var(--red-light)', cursor:'pointer',
              textAlign:'left', fontWeight:700, transition:'background 0.15s',
              fontFamily:'Rajdhani,sans-serif',
            }}
            onMouseEnter={e => e.currentTarget.style.background='var(--red-muted)'}
            onMouseLeave={e => e.currentTarget.style.background='none'}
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