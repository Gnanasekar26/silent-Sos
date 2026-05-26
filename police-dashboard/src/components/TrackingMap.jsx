import React, { useState, useEffect, useRef } from 'react';

/**
 * TrackingMap — Live OpenStreetMap with victim pins + auto-center
 *
 * Props:
 *   alerts       array    — list of SOS alerts with location data
 *   selected     object   — currently selected alert (map centers on it)
 *   onSelect     fn       — called when a victim card is clicked
 *   height       string   — CSS height (default '100%')
 *   showList     bool     — show victim list panel beside map (default true)
 *   liveRefresh  bool     — auto-refresh every 15s (default false)
 *   onStatusChange fn(id, status) — called when dispatch/resolve clicked
 */
export default function TrackingMap({
  alerts      = [],
  selected    = null,
  onSelect,
  height      = '100%',
  showList    = true,
  liveRefresh = false,
  onStatusChange,
}) {
  const [activePin, setActivePin]   = useState(selected);
  const [lastPing,  setLastPing]    = useState(new Date());
  const [pulse,     setPulse]       = useState(false);
  const timerRef = useRef(null);

  // Sync with parent selected
  useEffect(() => { if (selected) setActivePin(selected); }, [selected]);

  // Pulse every second for live indicator
  useEffect(() => {
    const t = setInterval(() => setPulse(p => !p), 900);
    return () => clearInterval(t);
  }, []);

  // Live refresh simulation
  useEffect(() => {
    if (!liveRefresh) return;
    timerRef.current = setInterval(() => {
      setLastPing(new Date());
    }, 15000);
    return () => clearInterval(timerRef.current);
  }, [liveRefresh]);

  const handlePinClick = (alert) => {
    setActivePin(alert);
    onSelect?.(alert);
  };

  const lat = activePin?.location?.latitude  || 13.0827;
  const lng = activePin?.location?.longitude || 80.2707;

  // OpenStreetMap URL centered on active pin
  const mapUrl = activePin
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.04},${lat-0.04},${lng+0.04},${lat+0.04}&layer=mapnik&marker=${lat},${lng}`
    : `https://www.openstreetmap.org/export/embed.html?bbox=80.16,12.97,80.32,13.13&layer=mapnik`;

  const fmtTime = (iso) => {
    if (!iso) return '—';
    const diff = Math.floor((Date.now() - new Date(iso)) / 60000);
    if (diff < 1)    return 'Just now';
    if (diff < 60)   return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff/60)}h ago`;
    return new Date(iso).toLocaleDateString('en-IN', { day:'2-digit', month:'short' });
  };

  const activeAlerts = alerts.filter(a => a.status === 'active' || a.status === 'on_the_way');

  return (
    <div style={{ display:'flex', height, gap:0, borderRadius:14, overflow:'hidden', border:'1px solid var(--border)', boxShadow:'var(--shadow-md)' }}>

      {/* ── Map area ── */}
      <div style={{ flex:1, position:'relative', overflow:'hidden' }}>

        {/* Map iframe — re-renders when activePin changes */}
        <iframe
          key={`${lat}-${lng}`}
          title="Tracking Map"
          src={mapUrl}
          style={{ width:'100%', height:'100%', border:'none', filter:'saturate(0.85) brightness(0.92)' }}
          allowFullScreen
        />

        {/* ── Overlay: live badge ── */}
        <div style={{ position:'absolute', top:14, left:14, display:'flex', gap:8, pointerEvents:'none' }}>
          <div style={{
            background: activeAlerts.length > 0 ? 'var(--red)' : 'var(--surface)',
            color: 'white', padding:'6px 14px', borderRadius:20,
            fontSize:12, fontWeight:700,
            display:'flex', alignItems:'center', gap:7,
            boxShadow: activeAlerts.length > 0 ? 'var(--shadow-red)' : 'var(--shadow-sm)',
            border: activeAlerts.length > 0 ? 'none' : '1px solid var(--border)',
          }}>
            <div className="siren-dot" style={{ width:7, height:7 }}/>
            {activeAlerts.length > 0
              ? `${activeAlerts.length} VICTIM${activeAlerts.length > 1 ? 'S' : ''} TRACKED`
              : 'NO ACTIVE ALERTS'
            }
          </div>

          {liveRefresh && (
            <div style={{
              background:'var(--surface)', color:'var(--text-muted)',
              padding:'6px 12px', borderRadius:20, fontSize:11,
              border:'1px solid var(--border)', display:'flex', alignItems:'center', gap:5,
            }}>
              <span style={{ fontSize:10, animation:'blink 1.5s infinite' }}>●</span>
              {lastPing.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}
            </div>
          )}
        </div>

        {/* ── Overlay: active pin info ── */}
        {activePin && (
          <div style={{
            position:'absolute', top:14, right:14,
            background:'var(--surface)', padding:'12px 16px',
            borderRadius:12, boxShadow:'var(--shadow-md)',
            pointerEvents:'none',
            borderLeft:'3px solid var(--red)',
            minWidth:200,
          }}>
            <div style={{ fontSize:13, fontWeight:700, color:'var(--text-primary)', marginBottom:4 }}>
              {activePin.user?.name || activePin.user?.phone || 'Unknown'}
            </div>
            <div style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'var(--text-muted)', marginBottom:3 }}>
              {lat.toFixed(5)}, {lng.toFixed(5)}
            </div>
            <div style={{ fontSize:11, color:'var(--red-light)', fontWeight:700, textTransform:'capitalize' }}>
              {activePin.status?.replace('_', ' ')}
            </div>
          </div>
        )}

        {/* ── No alerts overlay ── */}
        {alerts.length === 0 && (
          <div style={{
            position:'absolute', inset:0,
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
            background:'rgba(13,10,20,0.65)', backdropFilter:'blur(4px)',
          }}>
            <div style={{ fontSize:48, marginBottom:14 }}>📡</div>
            <div style={{ fontFamily:'Teko,sans-serif', fontSize:28, color:'var(--text-secondary)', letterSpacing:'0.08em' }}>No Live Alerts</div>
            <div style={{ fontSize:13, color:'var(--text-muted)', marginTop:6 }}>Map will update when SOS is triggered</div>
          </div>
        )}
      </div>

      {/* ── Victim list panel ── */}
      {showList && (
        <div style={{
          width: 260, flexShrink: 0,
          background: 'var(--surface)',
          borderLeft: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Panel header */}
          <div style={{ padding:'13px 16px', borderBottom:'1px solid var(--border)', flexShrink:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div className="siren-dot" style={{ width:7, height:7 }}/>
              <span style={{ fontFamily:'Teko,sans-serif', fontSize:16, letterSpacing:'0.06em' }}>Live Victims</span>
              <span style={{
                marginLeft:'auto',
                fontFamily:'JetBrains Mono', fontSize:10, color:'var(--text-muted)',
                background:'var(--surface-2)', padding:'2px 8px', borderRadius:6,
              }}>
                {alerts.length}
              </span>
            </div>
          </div>

          {/* Victim list */}
          <div style={{ flex:1, overflowY:'auto' }}>
            {alerts.length === 0 ? (
              <div style={{ padding:'32px 16px', textAlign:'center', color:'var(--text-muted)', fontSize:12 }}>
                No active alerts to track
              </div>
            ) : alerts.map(a => {
              const isActive = activePin?._id === a._id;
              const isLive   = a.status === 'active' || a.status === 'on_the_way';
              return (
                <div
                  key={a._id}
                  onClick={() => handlePinClick(a)}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                    borderLeft: `3px solid ${isActive ? 'var(--red)' : 'transparent'}`,
                    background: isActive ? 'rgba(198,40,40,0.08)' : 'transparent',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background='var(--surface-2)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background='transparent'; }}
                >
                  {/* ID + live dot */}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4 }}>
                    <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'var(--red-light)', fontWeight:700 }}>
                      #{a._id?.slice(-6).toUpperCase()}
                    </span>
                    {isLive && (
                      <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:10, color: a.status==='active'?'var(--red-light)':'var(--blue-light)', fontWeight:700 }}>
                        <span style={{ width:5, height:5, background: a.status==='active'?'var(--red)':'var(--blue)', borderRadius:'50%', animation:'blink 1s infinite' }}/>
                        {a.status === 'active' ? 'LIVE' : 'EN ROUTE'}
                      </span>
                    )}
                  </div>
                  {/* Name */}
                  <div style={{ fontSize:14, fontWeight:700, color:'var(--text-primary)', marginBottom:3 }}>
                    {a.user?.name || a.user?.phone || 'Unknown'}
                  </div>
                  {/* Location */}
                  <div style={{ fontSize:11, color:'var(--text-muted)' }}>
                    📍 {a.location?.latitude?.toFixed(4)}, {a.location?.longitude?.toFixed(4)}
                  </div>
                  <div style={{ fontSize:10, color:'var(--text-muted)', marginTop:2 }}>
                    {fmtTime(a.createdAt)}
                  </div>

                  {/* Quick actions on selected */}
                  {isActive && onStatusChange && (
                    <div style={{ display:'flex', gap:6, marginTop:9 }} onClick={e=>e.stopPropagation()}>
                      {a.status === 'active' && (
                        <button onClick={() => onStatusChange(a._id,'on_the_way')} className="btn btn-blue btn-sm" style={{ flex:1, justifyContent:'center', fontSize:10, padding:'5px 8px' }}>
                          🚔 Dispatch
                        </button>
                      )}
                      {(a.status==='active'||a.status==='on_the_way') && (
                        <button onClick={() => onStatusChange(a._id,'resolved')} className="btn btn-success btn-sm" style={{ flex:1, justifyContent:'center', fontSize:10, padding:'5px 8px' }}>
                          ✓ Resolve
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer: Google Maps link */}
          {activePin?.location?.latitude && (
            <div style={{ padding:'12px 16px', borderTop:'1px solid var(--border)', flexShrink:0 }}>
              <a
                href={`https://www.google.com/maps?q=${activePin.location.latitude},${activePin.location.longitude}`}
                target="_blank" rel="noreferrer"
                className="btn btn-ghost-blue btn-sm"
                style={{ width:'100%', justifyContent:'center', fontSize:12 }}
              >
                🗺 Open in Google Maps
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}