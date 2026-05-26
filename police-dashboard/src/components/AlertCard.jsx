import React, { useState } from 'react';

/**
 * AlertCard — reusable SOS alert card
 *
 * Props:
 *   alert       object   — SOS alert from MongoDB
 *   onAccept    fn(id)   — called when officer accepts (→ on_the_way)
 *   onResolve   fn(id)   — called when officer resolves
 *   onFalseAlarm fn(id)  — called when marked false alarm
 *   compact     bool     — smaller card for list views
 *   saving      bool     — disables buttons while API call in progress
 *   onClick     fn       — optional row click handler
 */

const STATUS = {
  active:      { label:'Active',      color:'var(--red-light)',  bg:'var(--red-muted)',           icon:'🚨', pulse:true  },
  on_the_way:  { label:'On The Way',  color:'var(--blue-light)', bg:'var(--blue-muted)',           icon:'🚔', pulse:false },
  resolved:    { label:'Resolved',    color:'#66BB6A',           bg:'rgba(46,125,50,0.12)',        icon:'✅', pulse:false },
  false_alarm: { label:'False Alarm', color:'var(--text-muted)', bg:'rgba(255,255,255,0.05)',      icon:'✗',  pulse:false },
};

function TimeAgo({ iso }) {
  if (!iso) return <span>—</span>;
  const diff = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (diff < 1)    return <span style={{ color:'var(--red-light)', fontWeight:700 }}>Just now</span>;
  if (diff < 60)   return <span>{diff}m ago</span>;
  if (diff < 1440) return <span>{Math.floor(diff / 60)}h ago</span>;
  return <span>{new Date(iso).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}</span>;
}

export default function AlertCard({
  alert,
  onAccept,
  onResolve,
  onFalseAlarm,
  compact = false,
  saving  = false,
  onClick,
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS[alert?.status] || STATUS.false_alarm;

  if (!alert) return null;

  const lat = alert.location?.latitude;
  const lng = alert.location?.longitude;
  const mapsUrl = lat && lng ? `https://www.google.com/maps?q=${lat},${lng}` : null;

  const handleToggle = () => {
    if (onClick) onClick(alert);
    else setExpanded(e => !e);
  };

  return (
    <div style={{
      background: alert.status === 'active'
        ? 'linear-gradient(135deg, rgba(198,40,40,0.08), rgba(13,10,20,0.9))'
        : 'var(--surface)',
      border: `1px solid ${alert.status === 'active' ? 'rgba(198,40,40,0.35)' : 'var(--border)'}`,
      borderRadius: compact ? 12 : 14,
      overflow: 'hidden',
      transition: 'box-shadow 0.2s, transform 0.2s',
      boxShadow: alert.status === 'active' ? '0 0 20px rgba(198,40,40,0.15)' : 'none',
      cursor: 'pointer',
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = alert.status==='active'?'0 0 20px rgba(198,40,40,0.15)':'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* ── Main content ── */}
      <div
        style={{ padding: compact ? '13px 16px' : '17px 20px', display:'flex', alignItems:'flex-start', gap:14 }}
        onClick={handleToggle}
      >
        {/* Status icon */}
        <div style={{
          width: compact ? 42 : 50, height: compact ? 42 : 50,
          minWidth: compact ? 42 : 50,
          borderRadius: 12,
          background: cfg.bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: compact ? 20 : 24,
          position: 'relative',
          flexShrink: 0,
        }}>
          {cfg.icon}
          {cfg.pulse && (
            <div style={{
              position: 'absolute', inset: -3, borderRadius: 15,
              border: '2px solid var(--red)',
              animation: 'pulse-ring 1.5s ease-out infinite',
              opacity: 0.5,
            }}/>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Top row: ID + badge */}
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5, flexWrap:'wrap' }}>
            <span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:cfg.color, fontWeight:700 }}>
              #{alert._id?.slice(-8).toUpperCase()}
            </span>
            <span style={{
              padding:'2px 8px', borderRadius:20, background:cfg.bg,
              color:cfg.color, fontSize:10, fontWeight:700, letterSpacing:'0.05em',
              display:'flex', alignItems:'center', gap:4,
            }}>
              {cfg.pulse && <span style={{ width:5, height:5, background:'var(--red-light)', borderRadius:'50%', animation:'blink 1s infinite' }}/>}
              {cfg.label}
            </span>
            <span style={{
              padding:'2px 8px', borderRadius:20,
              background:'rgba(255,255,255,0.06)', color:'var(--text-muted)',
              fontSize:10, fontWeight:700, letterSpacing:'0.05em', textTransform:'capitalize',
            }}>
              {alert.triggerMethod}
            </span>
          </div>

          {/* Victim name */}
          <div style={{ fontSize: compact ? 15 : 17, fontWeight:700, color:'var(--text-primary)', marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {alert.user?.name || alert.user?.phone || 'Unknown Victim'}
          </div>

          {/* Meta row */}
          <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
            <span style={{ fontSize:12, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:4 }}>
              📍 {alert.location?.address || (lat && lng ? `${lat.toFixed(4)}, ${lng.toFixed(4)}` : 'No location')}
            </span>
            <span style={{ fontSize:12, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:4 }}>
              🕐 <TimeAgo iso={alert.createdAt}/>
            </span>
            {alert.user?.phone && !compact && (
              <span style={{ fontSize:12, color:'var(--blue-light)' }}>📞 {alert.user.phone}</span>
            )}
          </div>
        </div>

        {/* Right: actions + expand toggle */}
        <div style={{ display:'flex', gap:7, flexShrink:0, alignItems:'flex-start' }} onClick={e => e.stopPropagation()}>
          {alert.status === 'active' && onAccept && (
            <button onClick={() => onAccept(alert._id)} disabled={saving} className="btn btn-primary btn-sm">
              🚔 Accept
            </button>
          )}
          {alert.status === 'on_the_way' && onResolve && (
            <button onClick={() => onResolve(alert._id)} disabled={saving} className="btn btn-success btn-sm">
              ✓ Resolve
            </button>
          )}
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-ghost-blue btn-sm" style={{ fontSize:11 }}>
              🗺 Map
            </a>
          )}
          {!compact && (
            <span style={{ fontSize:16, color:'var(--text-muted)', padding:'6px 4px', alignSelf:'center' }}>
              {expanded ? '▲' : '▼'}
            </span>
          )}
        </div>
      </div>

      {/* ── Expanded detail ── */}
      {expanded && !compact && (
        <div style={{
          padding: '0 20px 18px',
          borderTop: '1px solid var(--border)',
          paddingTop: 16,
          animation: 'fade-in 0.2s ease',
        }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:16 }}>
            {[
              ['Victim Name',  alert.user?.name || '—'],
              ['Phone',        alert.user?.phone || '—'],
              ['Age / Gender', `${alert.user?.age||'—'} / ${alert.user?.gender||'—'}`],
              ['Latitude',     lat?.toFixed(6) || '—'],
              ['Longitude',    lng?.toFixed(6) || '—'],
              ['Alert ID',     alert._id],
              ['Triggered At', alert.createdAt ? new Date(alert.createdAt).toLocaleString('en-IN') : '—'],
              ['Resolved At',  alert.resolvedAt ? new Date(alert.resolvedAt).toLocaleString('en-IN') : 'Pending'],
              ['Notes',        alert.notes || 'None'],
            ].map(([l,v]) => (
              <div key={l} style={{ background:'var(--surface-2)', padding:'10px 12px', borderRadius:8 }}>
                <div style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginBottom:3 }}>{l}</div>
                <div style={{
                  fontSize: l==='Alert ID' ? 10 : 13,
                  color: 'var(--text-primary)', fontWeight:600, wordBreak:'break-all',
                  fontFamily: l==='Alert ID'||l==='Latitude'||l==='Longitude' ? 'JetBrains Mono' : 'inherit',
                }}>{String(v)}</div>
              </div>
            ))}
          </div>

          {/* Extended actions */}
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {alert.status === 'active' && (
              <>
                {onAccept && <button onClick={() => onAccept(alert._id)} disabled={saving} className="btn btn-blue btn-sm">🚔 Accept & En Route</button>}
                {onResolve && <button onClick={() => onResolve(alert._id)} disabled={saving} className="btn btn-success btn-sm">✅ Resolve Directly</button>}
                {onFalseAlarm && <button onClick={() => onFalseAlarm(alert._id)} disabled={saving} className="btn btn-sm" style={{ background:'var(--surface-3)', color:'var(--text-muted)', border:'1px solid var(--border)' }}>✗ False Alarm</button>}
              </>
            )}
            {alert.status === 'on_the_way' && onResolve && (
              <button onClick={() => onResolve(alert._id)} disabled={saving} className="btn btn-success btn-sm">✅ Mark Resolved</button>
            )}
            {mapsUrl && (
              <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-ghost-blue btn-sm">🗺 Open in Google Maps</a>
            )}
            {alert.user?.phone && (
              <a href={`tel:${alert.user.phone}`} className="btn btn-ghost btn-sm">📞 Call Victim</a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}