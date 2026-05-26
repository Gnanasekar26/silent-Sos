import React, { useState, useEffect, useRef } from 'react';
import { sosAPI } from '../services/api';

export default function LiveTrackingPage() {
  const [alerts,   setAlerts]   = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [lastPing, setLastPing] = useState(new Date());
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchAlerts();
    // Live polling every 15s
    intervalRef.current = setInterval(() => fetchAlerts(true), 15000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const fetchAlerts = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res  = await sosAPI.getAll({ status:'active' });
      const list = res?.data || [];
      setAlerts(list);
      setLastPing(new Date());
      if (list.length > 0 && !selected) setSelected(list[0]);
      else if (selected) {
        const updated = list.find(a => a._id === selected._id);
        if (updated) setSelected(updated);
      }
    } catch {
      if (!silent) setError('Cannot load live alerts.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const lat = selected?.location?.latitude  || 13.0827;
  const lng = selected?.location?.longitude || 80.2707;

  // OpenStreetMap URL centered on selected victim
  const mapUrl = selected
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.04},${lat-0.04},${lng+0.04},${lat+0.04}&layer=mapnik&marker=${lat},${lng}`
    : `https://www.openstreetmap.org/export/embed.html?bbox=80.18,12.98,80.32,13.12&layer=mapnik`;

  const fmtTime = (iso) => {
    if (!iso) return '—';
    const diff = Math.floor((Date.now() - new Date(iso)) / 60000);
    if (diff < 1)    return 'Just now';
    if (diff < 60)   return `${diff}m ago`;
    return `${Math.floor(diff/60)}h ago`;
  };

  return (
    <div style={{ display:'flex', gap:18, height:'calc(100vh - 148px)' }}>

      {/* ── Left: victim list ── */}
      <div style={{ width:300, display:'flex', flexDirection:'column', gap:10 }}>
        {/* Live status bar */}
        <div style={{
          background:'var(--surface-2)', border:'1px solid var(--border)', borderRadius:10,
          padding:'10px 14px', display:'flex', alignItems:'center', gap:8,
        }}>
          <div className="siren-dot" style={{ width:8, height:8 }}/>
          <span style={{ fontSize:12, fontWeight:700, color:'var(--text-secondary)', letterSpacing:'0.06em' }}>
            LIVE TRACKING
          </span>
          <span style={{ marginLeft:'auto', fontFamily:'JetBrains Mono', fontSize:10, color:'var(--text-muted)' }}>
            {lastPing.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}
          </span>
        </div>

        {error && <div style={{ fontSize:12, color:'var(--red-light)', background:'var(--red-muted)', padding:'8px 12px', borderRadius:8 }}>⚠ {error}</div>}

        <div className="card" style={{ flex:1, overflow:'auto' }}>
          {loading ? (
            [1,2,3].map(i => <div key={i} className="skeleton" style={{ height:82, margin:12, borderRadius:10 }}/>)
          ) : alerts.length === 0 ? (
            <div style={{ padding:'48px 16px', textAlign:'center', color:'var(--text-muted)' }}>
              <div style={{ fontSize:36, marginBottom:12 }}>📡</div>
              <div style={{ fontFamily:'Teko,sans-serif', fontSize:20 }}>No Active Alerts</div>
              <div style={{ fontSize:12, marginTop:6 }}>Tracking will appear here when SOS is triggered</div>
            </div>
          ) : alerts.map(a => {
            const isSel = selected?._id === a._id;
            return (
              <div key={a._id} onClick={() => setSelected(a)} style={{
                padding: '14px 16px', borderBottom: '1px solid var(--border)',
                cursor: 'pointer',
                borderLeft: `3px solid ${isSel ? 'var(--red)' : 'transparent'}`,
                background: isSel ? 'rgba(198,40,40,0.08)' : 'transparent',
                transition: 'all 0.15s',
              }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:5 }}>
                  <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'var(--red-light)', fontWeight:700 }}>
                    #{a._id?.slice(-6).toUpperCase()}
                  </span>
                  <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:10, color:'var(--red-light)', fontWeight:700 }}>
                    <span style={{ width:6, height:6, background:'var(--red-light)', borderRadius:'50%', animation:'blink 1s infinite' }}/>
                    LIVE
                  </span>
                </div>
                <div style={{ fontSize:15, fontWeight:700, color:'var(--text-primary)', marginBottom:3 }}>
                  {a.user?.name || a.user?.phone || 'Unknown'}
                </div>
                <div style={{ fontSize:11, color:'var(--text-muted)' }}>
                  📍 {a.location?.latitude?.toFixed(4)}, {a.location?.longitude?.toFixed(4)}
                </div>
                <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2 }}>
                  🕐 {fmtTime(a.createdAt)} · {a.triggerMethod}
                </div>
                {a.user?.phone && (
                  <div style={{ fontSize:11, color:'var(--blue-light)', marginTop:4 }}>
                    📞 {a.user.phone}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Refresh button */}
        <button onClick={() => fetchAlerts()} className="btn btn-ghost" style={{ width:'100%', justifyContent:'center', fontSize:13 }}>
          ↻ Refresh Locations
        </button>
      </div>

      {/* ── Right: map + info ── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:14 }}>

        {/* Map */}
        <div className="card" style={{ flex:1, overflow:'hidden', position:'relative', border:'1px solid var(--border)' }}>
          {loading ? (
            <div className="skeleton" style={{ width:'100%', height:'100%', borderRadius:14 }}/>
          ) : (
            <iframe
              key={mapUrl}
              title="Live Tracking Map"
              src={mapUrl}
              style={{ width:'100%', height:'100%', border:'none', filter:'saturate(0.85) brightness(0.95)' }}
              allowFullScreen
            />
          )}

          {/* Overlay badges */}
          <div style={{ position:'absolute', top:14, left:14, display:'flex', gap:8, pointerEvents:'none' }}>
            <div style={{
              background:'var(--red)', color:'white',
              padding:'6px 14px', borderRadius:20,
              fontSize:12, fontWeight:700,
              display:'flex', alignItems:'center', gap:7,
              boxShadow:'var(--shadow-red)',
            }}>
              <div className="siren-dot" style={{ width:7, height:7, flexShrink:0 }}/>
              {alerts.length} VICTIM{alerts.length !== 1 ? 'S' : ''} TRACKED
            </div>
            <div style={{
              background:'var(--surface)', color:'var(--text-secondary)',
              padding:'6px 12px', borderRadius:20, fontSize:11,
              border:'1px solid var(--border)',
            }}>
              🔄 Auto-refresh 15s
            </div>
          </div>

          {/* Selected victim label */}
          {selected && (
            <div style={{
              position:'absolute', top:14, right:14,
              background:'var(--surface)', padding:'10px 16px', borderRadius:12,
              boxShadow:'var(--shadow-md)', pointerEvents:'none',
              borderLeft:'3px solid var(--red)',
            }}>
              <div style={{ fontSize:13, fontWeight:700, color:'var(--text-primary)', marginBottom:2 }}>
                {selected.user?.name || 'Unknown'}
              </div>
              <div style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'var(--text-muted)' }}>
                {lat.toFixed(5)}, {lng.toFixed(5)}
              </div>
            </div>
          )}

          {/* No alerts state over map */}
          {!loading && alerts.length === 0 && (
            <div style={{
              position:'absolute', inset:0, display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center',
              background:'rgba(13,10,20,0.7)', backdropFilter:'blur(4px)',
            }}>
              <div style={{ fontSize:48, marginBottom:12 }}>📡</div>
              <div style={{ fontFamily:'Teko,sans-serif', fontSize:28, color:'var(--text-secondary)', letterSpacing:'0.08em' }}>
                No Live Alerts
              </div>
              <div style={{ fontSize:13, color:'var(--text-muted)', marginTop:6 }}>
                Map will update when SOS alerts are triggered
              </div>
            </div>
          )}
        </div>

        {/* Selected victim detail */}
        {selected && (
          <div className="card" style={{ padding:'16px 20px', animation:'slide-up 0.2s ease' }}>
            <div style={{ display:'flex', gap:20, alignItems:'center', flexWrap:'wrap' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{
                  width:44, height:44, borderRadius:11, background:'var(--red)',
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:20,
                  boxShadow:'var(--shadow-red)', position:'relative',
                }}>
                  🚨
                  <div style={{ position:'absolute', inset:-3, borderRadius:14, border:'2px solid var(--red)', animation:'pulse-ring 1.5s ease-out infinite', opacity:0.5 }}/>
                </div>
                <div>
                  <div style={{ fontSize:17, fontWeight:700, color:'var(--text-primary)' }}>
                    {selected.user?.name || 'Unknown Victim'}
                  </div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', fontFamily:'JetBrains Mono' }}>
                    {selected._id?.slice(-8).toUpperCase()}
                  </div>
                </div>
              </div>

              {[
                ['Phone',    selected.user?.phone || '—'],
                ['Location', selected.location?.address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`],
                ['Triggered',fmtTime(selected.createdAt)],
                ['Method',   selected.triggerMethod],
              ].map(([l,v]) => (
                <div key={l}>
                  <div style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginBottom:2 }}>{l}</div>
                  <div style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', textTransform:'capitalize' }}>{v}</div>
                </div>
              ))}

              <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
                {selected.user?.phone && (
                  <a href={`tel:${selected.user.phone}`} className="btn btn-blue btn-sm">📞 Call</a>
                )}
                <a
                  href={`https://www.google.com/maps?q=${lat},${lng}`}
                  target="_blank" rel="noreferrer"
                  className="btn btn-ghost-blue btn-sm"
                >
                  🗺 Open Maps
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}