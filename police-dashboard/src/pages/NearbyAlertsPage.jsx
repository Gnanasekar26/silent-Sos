import React, { useState, useEffect } from 'react';
import { sosAPI } from '../services/api';

const STATUS_BADGE = {
  active:      { cls:'badge-red',    label:'● Active',      color:'var(--red-light)'  },
  on_the_way:  { cls:'badge-blue',   label:'⚡ On Way',     color:'var(--blue-light)' },
  resolved:    { cls:'badge-green',  label:'✓ Resolved',    color:'#66BB6A'           },
  false_alarm: { cls:'badge-grey',   label:'✗ False Alarm', color:'var(--text-muted)' },
};

function AlertRow({ alert, onAccept, onResolve, saving }) {
  const [expanded, setExpanded] = useState(false);
  const badge = STATUS_BADGE[alert.status] || STATUS_BADGE.false_alarm;

  const fmtTime = (iso) => {
    if (!iso) return '—';
    const diff = Math.floor((Date.now() - new Date(iso)) / 60000);
    if (diff < 1)    return 'Just now';
    if (diff < 60)   return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff/60)}h ago`;
    return new Date(iso).toLocaleDateString('en-IN', { day:'2-digit', month:'short' });
  };

  const mapsUrl = alert.location?.latitude
    ? `https://www.google.com/maps?q=${alert.location.latitude},${alert.location.longitude}`
    : null;

  return (
    <div style={{
      background: alert.status === 'active' ? 'rgba(198,40,40,0.06)' : 'var(--surface)',
      border: `1px solid ${alert.status === 'active' ? 'rgba(198,40,40,0.3)' : 'var(--border)'}`,
      borderRadius: 14, marginBottom: 12, overflow: 'hidden',
      transition: 'all 0.2s',
      boxShadow: alert.status === 'active' ? '0 0 20px rgba(198,40,40,0.12)' : 'none',
    }}>
      {/* Main row */}
      <div style={{ padding:'16px 20px', display:'flex', alignItems:'center', gap:16, cursor:'pointer' }} onClick={() => setExpanded(e => !e)}>
        {/* Alert indicator */}
        <div style={{
          width: 48, height: 48, minWidth: 48, borderRadius: 12,
          background: alert.status === 'active' ? 'var(--red)' : 'var(--surface-2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, position: 'relative',
          boxShadow: alert.status === 'active' ? 'var(--shadow-red)' : 'none',
        }}>
          {alert.status === 'active' ? '🚨' : alert.status === 'on_the_way' ? '🚔' : '✅'}
          {alert.status === 'active' && (
            <div style={{ position:'absolute', inset:-2, borderRadius:14, border:'2px solid var(--red)', animation:'pulse-ring 1.5s ease-out infinite', opacity:0.6 }}/>
          )}
        </div>

        <div style={{ flex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <span style={{ fontFamily:'JetBrains Mono', fontSize:12, color:'var(--red-light)', fontWeight:700 }}>
              #{alert._id?.slice(-8).toUpperCase()}
            </span>
            <span className={`badge ${badge.cls}`} style={{ fontSize:10 }}>{badge.label}</span>
            <span className="badge badge-grey" style={{ fontSize:10, textTransform:'capitalize' }}>{alert.triggerMethod}</span>
          </div>
          <div style={{ fontSize:16, fontWeight:700, color:'var(--text-primary)', marginBottom:3 }}>
            {alert.user?.name || alert.user?.phone || 'Unknown Victim'}
          </div>
          <div style={{ fontSize:13, color:'var(--text-muted)', display:'flex', gap:16 }}>
            <span>📍 {alert.location?.address || `${alert.location?.latitude?.toFixed(4)}, ${alert.location?.longitude?.toFixed(4)}` || 'No location'}</span>
            <span>🕐 {fmtTime(alert.createdAt)}</span>
            {alert.user?.phone && <span>📞 {alert.user.phone}</span>}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display:'flex', gap:8, flexShrink:0 }} onClick={e => e.stopPropagation()}>
          {alert.status === 'active' && (
            <button onClick={() => onAccept(alert._id)} disabled={saving} className="btn btn-primary btn-sm">
              🚔 Accept & Dispatch
            </button>
          )}
          {alert.status === 'on_the_way' && (
            <button onClick={() => onResolve(alert._id)} disabled={saving} className="btn btn-success btn-sm">
              ✓ Mark Resolved
            </button>
          )}
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-ghost-blue btn-sm">
              🗺 Maps
            </a>
          )}
          <span style={{ color:'var(--text-muted)', fontSize:18, padding:'0 4px' }}>{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div style={{ padding:'0 20px 18px', borderTop:'1px solid var(--border)', paddingTop:16, animation:'fade-in 0.2s ease' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
            {[
              ['Victim Name',  alert.user?.name || '—'],
              ['Phone',        alert.user?.phone || '—'],
              ['Age / Gender', `${alert.user?.age || '—'} / ${alert.user?.gender || '—'}`],
              ['Latitude',     alert.location?.latitude?.toFixed(6) || '—'],
              ['Longitude',    alert.location?.longitude?.toFixed(6) || '—'],
              ['Trigger',      alert.triggerMethod],
              ['Alert ID',     alert._id],
              ['Created',      new Date(alert.createdAt).toLocaleString('en-IN')],
              ['Resolved At',  alert.resolvedAt ? new Date(alert.resolvedAt).toLocaleString('en-IN') : 'Not yet'],
            ].map(([l,v]) => (
              <div key={l}>
                <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginBottom:3 }}>{l}</div>
                <div style={{ fontSize:13, color:'var(--text-primary)', fontFamily: l==='Alert ID'||l==='Latitude'||l==='Longitude'?'JetBrains Mono':'inherit', fontSize: l==='Alert ID'?11:13, wordBreak:'break-all' }}>{String(v)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function NearbyAlertsPage() {
  const [alerts,  setAlerts]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [filter,  setFilter]  = useState('all');
  const [saving,  setSaving]  = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => { fetchAlerts(); }, []);

  // Auto-refresh every 30s
  useEffect(() => {
    const t = setInterval(() => { fetchAlerts(true); }, 30000);
    return () => clearInterval(t);
  }, []);

  const fetchAlerts = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      // GET /api/sos/all-alerts → { success, count, data:[...] }
      const res  = await sosAPI.getAll();
      const list = [...(res?.data || [])].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAlerts(list);
      setLastRefresh(new Date());
    } catch {
      setError('Cannot reach backend. Is node server.js running?');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const acceptAlert = async (id) => {
    setSaving(true);
    try {
      // PUT /api/sos/:id/status  { status: 'on_the_way' }
      await sosAPI.updateStatus(id, 'on_the_way');
      setAlerts(prev => prev.map(a => a._id === id ? { ...a, status:'on_the_way' } : a));
    } catch { alert('Failed to accept. Try again.'); }
    finally { setSaving(false); }
  };

  const resolveAlert = async (id) => {
    setSaving(true);
    try {
      // PUT /api/sos/:id/status  { status: 'resolved' }
      await sosAPI.updateStatus(id, 'resolved');
      setAlerts(prev => prev.map(a => a._id === id ? { ...a, status:'resolved', resolvedAt: new Date().toISOString() } : a));
    } catch { alert('Failed to resolve. Try again.'); }
    finally { setSaving(false); }
  };

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.status === filter);
  const activeCount = alerts.filter(a => a.status === 'active').length;

  return (
    <div>
      {/* Active alert banner */}
      {!loading && activeCount > 0 && (
        <div style={{
          background: 'linear-gradient(90deg, var(--red-deep), #2D0A0A)',
          border: '1px solid rgba(198,40,40,0.5)', borderRadius: 12,
          padding: '14px 20px', marginBottom: 22,
          display: 'flex', alignItems: 'center', gap: 14,
          boxShadow: 'var(--shadow-red)',
          animation: 'fade-in 0.3s ease',
        }}>
          <div className="siren-dot"/>
          <span style={{ color: 'white', fontFamily:'Teko,sans-serif', fontSize:20, letterSpacing:'0.06em' }}>
            {activeCount} ACTIVE SOS ALERT{activeCount > 1 ? 'S' : ''} — IMMEDIATE RESPONSE REQUIRED
          </span>
          <button onClick={() => fetchAlerts()} style={{ marginLeft:'auto', background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.2)', color:'white', borderRadius:8, padding:'5px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>
            ↻ Refresh
          </button>
        </div>
      )}

      {error && (
        <div style={{ background:'var(--red-muted)', border:'1px solid rgba(198,40,40,0.3)', borderRadius:10, padding:'11px 16px', marginBottom:16, color:'var(--red-light)', fontSize:13, display:'flex', gap:10, alignItems:'center' }}>
          ⚠ {error}
          <button onClick={() => fetchAlerts()} style={{ marginLeft:'auto', background:'var(--red)', color:'white', border:'none', borderRadius:6, padding:'4px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>Retry</button>
        </div>
      )}

      {/* Controls */}
      <div style={{ display:'flex', gap:10, marginBottom:20, alignItems:'center', flexWrap:'wrap' }}>
        <div style={{ display:'flex', gap:6 }}>
          {['all','active','on_the_way','resolved','false_alarm'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className="btn btn-sm" style={{
              background: filter===f ? (f==='active'?'var(--red)':'var(--blue)') : 'var(--surface-2)',
              color: filter===f ? 'white' : 'var(--text-muted)',
              border: `1px solid ${filter===f ? 'transparent' : 'var(--border)'}`,
              textTransform:'capitalize', fontSize:11,
            }}>
              {f.replace('_',' ')}
              {f === 'active' && activeCount > 0 && (
                <span style={{ background:'white', color:'var(--red)', borderRadius:10, padding:'0 5px', fontSize:10, fontWeight:800, marginLeft:4 }}>{activeCount}</span>
              )}
            </button>
          ))}
        </div>
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:11, color:'var(--text-muted)', fontFamily:'JetBrains Mono' }}>
            {filtered.length} alerts · refreshed {lastRefresh.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}
          </span>
          <button onClick={() => fetchAlerts()} className="btn btn-ghost btn-sm">↻ Refresh</button>
        </div>
      </div>

      {/* Alert list */}
      {loading ? (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height:88, borderRadius:14 }}/>)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'72px 20px', color:'var(--text-muted)' }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🚔</div>
          <div style={{ fontFamily:'Teko,sans-serif', fontSize:24, marginBottom:8 }}>
            {filter === 'all' ? 'No Alerts in Database' : `No ${filter.replace('_',' ')} Alerts`}
          </div>
          <div style={{ fontSize:13 }}>
            {filter === 'all' ? 'SOS alerts from the mobile app will appear here' : 'Try a different filter'}
          </div>
        </div>
      ) : (
        filtered.map(a => (
          <AlertRow key={a._id} alert={a} onAccept={acceptAlert} onResolve={resolveAlert} saving={saving} />
        ))
      )}
    </div>
  );
}