import React, { useState, useEffect } from 'react';
import { sosAPI } from '../services/api';

const STATUS_BADGE = {
  active:      { cls:'badge-red',    label:'● Active'     },
  on_the_way:  { cls:'badge-orange', label:'⚡ On way'    },
  resolved:    { cls:'badge-green',  label:'✓ Resolved'   },
  false_alarm: { cls:'badge-grey',   label:'✗ False alarm'},
};

export default function AlertsMapPage() {
  const [alerts,   setAlerts]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [filter,   setFilter]   = useState('all');
  const [saving,   setSaving]   = useState(false);

  useEffect(() => { fetchAlerts(); }, []);
  useEffect(() => { if (!loading) fetchAlerts(); }, [filter]);

  const fetchAlerts = async () => {
    setLoading(true); setError(null);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const res  = await sosAPI.getAll(params);
      const list = [...(res?.data || [])].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAlerts(list);
      setSelected(list.find(a => a.status === 'active') || list[0] || null);
    } catch { setError('Cannot load alerts.'); }
    finally   { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    setSaving(true);
    try {
      await sosAPI.updateStatus(id, status);
      setAlerts(prev => prev.map(a => a._id === id ? { ...a, status } : a));
      if (selected?._id === id) setSelected(s => ({ ...s, status }));
    } catch { alert('Failed to update status.'); }
    finally { setSaving(false); }
  };

  const fmtTime = (iso) => {
    if (!iso) return '—';
    const diff = Math.floor((Date.now() - new Date(iso)) / 60000);
    if (diff < 1)    return 'Just now';
    if (diff < 60)   return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return new Date(iso).toLocaleDateString('en-IN', { day:'2-digit', month:'short' });
  };

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.status === filter);

  // Build OpenStreetMap URL for selected alert
  const lat = selected?.location?.latitude  || 13.0827;
  const lng = selected?.location?.longitude || 80.2707;
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.05},${lat-0.05},${lng+0.05},${lat+0.05}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div style={{ display:'flex', gap:18, height:'calc(100vh - 148px)' }}>

      {/* ── Left alert list ── */}
      <div style={{ width:290, display:'flex', flexDirection:'column', gap:10 }}>
        <div style={{ display:'flex', gap:5 }}>
          {['all','active','on_the_way','resolved'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className="btn btn-sm" style={{
              flex:1, justifyContent:'center',
              background: filter===f ? 'var(--red)' : 'white',
              color:      filter===f ? 'white' : 'var(--text-secondary)',
              border:     filter===f ? 'none' : '1.5px solid var(--border-strong)',
              fontSize:9, padding:'5px 2px', textTransform:'capitalize',
            }}>
              {f.replace('_',' ')}
            </button>
          ))}
          <button onClick={fetchAlerts} className="btn btn-sm btn-ghost" style={{ padding:'5px 8px' }}>↻</button>
        </div>

        {error && (
          <div style={{ fontSize:12, color:'var(--warning)', background:'var(--warning-bg)', padding:'8px 12px', borderRadius:8 }}>
            ⚠ {error}
          </div>
        )}

        <div className="card" style={{ flex:1, overflow:'auto' }}>
          {loading
            ? [1,2,3].map(i => <div key={i} className="skeleton" style={{ height:80, margin:12, borderRadius:8 }}/>)
            : filtered.length === 0
              ? <div style={{ padding:'40px 16px', textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>No alerts</div>
              : filtered.map(a => {
                  const badge = STATUS_BADGE[a.status] || STATUS_BADGE.resolved;
                  const isSel = selected?._id === a._id;
                  return (
                    <div key={a._id} onClick={() => setSelected(a)} style={{
                      padding:'13px 14px', borderBottom:'1px solid var(--border)',
                      cursor:'pointer',
                      borderLeft: `3px solid ${isSel ? 'var(--red)' : 'transparent'}`,
                      background: isSel ? 'var(--red-muted)' : 'white',
                      transition:'all 0.15s',
                    }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                        <span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'var(--red)', fontWeight:700 }}>
                          {a._id.slice(-6).toUpperCase()}
                        </span>
                        <span className={`badge ${badge.cls}`} style={{ fontSize:10 }}>{badge.label}</span>
                      </div>
                      <div style={{ fontSize:13, fontWeight:700, color:'var(--text-primary)', marginBottom:3 }}>
                        {a.user?.name || a.user?.phone || 'Unknown'}
                      </div>
                      <div style={{ fontSize:11, color:'var(--text-muted)' }}>
                        📍 {a.location?.address || `${a.location?.latitude?.toFixed(4)}, ${a.location?.longitude?.toFixed(4)}` || 'No location'}
                      </div>
                      <div style={{ fontSize:10, color:'var(--text-muted)', marginTop:2 }}>
                        {fmtTime(a.createdAt)} · {a.triggerMethod}
                      </div>
                    </div>
                  );
                })
          }
        </div>
      </div>

      {/* ── Right: map + detail ── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:14 }}>

        {/* OpenStreetMap iframe */}
        <div className="card" style={{ flex:1, overflow:'hidden', position:'relative' }}>
          {loading ? (
            <div className="skeleton" style={{ width:'100%', height:'100%' }}/>
          ) : (
            <iframe
              key={mapUrl}
              title="Alert Map"
              src={mapUrl}
              style={{ width:'100%', height:'100%', border:'none', filter:'saturate(0.9)' }}
              allowFullScreen
            />
          )}

          {/* Live badge */}
          {!loading && alerts.filter(a => a.status === 'active').length > 0 && (
            <div style={{
              position:'absolute', top:14, left:14,
              background:'var(--red)', color:'white',
              padding:'7px 14px', borderRadius:20,
              fontSize:12, fontWeight:700,
              display:'flex', alignItems:'center', gap:7,
              boxShadow:'0 4px 16px rgba(198,40,40,0.45)',
              pointerEvents:'none',
            }}>
              <div style={{ width:7, height:7, background:'white', borderRadius:'50%', animation:'blink 1s infinite' }}/>
              {alerts.filter(a => a.status === 'active').length} LIVE
            </div>
          )}

          {/* Selected user label over map */}
          {selected && !loading && (
            <div style={{
              position:'absolute', top:14, right:14,
              background:'white', padding:'8px 14px', borderRadius:10,
              fontSize:12, fontWeight:700, color:'var(--text-primary)',
              boxShadow:'var(--shadow-md)', pointerEvents:'none',
              borderLeft:'3px solid var(--red)',
            }}>
              📍 {selected.user?.name || 'Unknown'} — {selected.location?.latitude?.toFixed(4)}, {selected.location?.longitude?.toFixed(4)}
            </div>
          )}
        </div>

        {/* Selected alert detail bar */}
        {selected && (
          <div className="card" style={{ padding:'14px 20px' }}>
            <div style={{ display:'flex', gap:20, alignItems:'center', flexWrap:'wrap' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{
                  width:42, height:42, borderRadius:10,
                  background: selected.status==='active' ? 'var(--red)' : 'var(--grey-100)',
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:18,
                }}>
                  {selected.status==='active' ? '🚨' : selected.status==='resolved' ? '✅' : '⚡'}
                </div>
                <div>
                  <div style={{ fontWeight:700, color:'var(--text-primary)' }}>
                    {selected.user?.name || selected.user?.phone || 'Unknown'}
                  </div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:'JetBrains Mono' }}>
                    {selected._id.slice(-8).toUpperCase()}
                  </div>
                </div>
              </div>

              {[
                ['Location', selected.location?.address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`],
                ['When',     fmtTime(selected.createdAt)],
                ['Method',   selected.triggerMethod],
                ['Status',   selected.status?.replace('_',' ')],
              ].map(([l,v]) => (
                <div key={l}>
                  <div style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginBottom:2 }}>{l}</div>
                  <div style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)', textTransform:'capitalize' }}>{v}</div>
                </div>
              ))}

              {/* Action buttons */}
              <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
                {selected.status === 'active' && <>
                  <button onClick={() => updateStatus(selected._id, 'on_the_way')} disabled={saving} className="btn btn-sm" style={{ background:'var(--warning)', color:'white', border:'none' }}>⚡ Dispatch</button>
                  <button onClick={() => updateStatus(selected._id, 'resolved')}   disabled={saving} className="btn btn-sm btn-ghost">✓ Resolve</button>
                </>}
                {selected.status === 'on_the_way' && (
                  <button onClick={() => updateStatus(selected._id, 'resolved')} disabled={saving} className="btn btn-sm btn-primary">✓ Mark Resolved</button>
                )}
                {selected.status === 'resolved' && (
                  <span className="badge badge-green" style={{ padding:'8px 14px', fontSize:12 }}>✓ Resolved</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}