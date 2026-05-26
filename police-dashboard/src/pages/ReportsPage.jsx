import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../services/api';

export default function ReportsPage() {
  const [reports,  setReports]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [search,   setSearch]   = useState('');
  const [selected, setSelected] = useState(null);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    setLoading(true); setError(null);
    try {
      // GET /api/reports/all → { success, count, data:[...resolved alerts] }
      const res  = await reportsAPI.getAll();
      const list = [...(res?.data || [])].sort((a,b) => new Date(b.resolvedAt||b.createdAt) - new Date(a.resolvedAt||a.createdAt));
      setReports(list);
    } catch { setError('Cannot load reports. Is backend running?'); }
    finally   { setLoading(false); }
  };

  const downloadPdf = async (id) => {
    setDownloading(id);
    try {
      // GET /api/reports/generate/:sosAlertId  → PDF download
      const token = sessionStorage.getItem('_backendToken') || localStorage.getItem('policeToken');
      const url = `http://localhost:5000/api/reports/generate/${id}`;
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const a    = document.createElement('a');
      a.href     = URL.createObjectURL(blob);
      a.download = `SilentSOS_Report_${id.slice(-8).toUpperCase()}.pdf`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      alert('PDF download failed. Make sure pdfkit is installed: npm install pdfkit');
    } finally {
      setDownloading(null);
    }
  };

  const fmtDate = (iso) => iso ? new Date(iso).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—';
  const duration = (start, end) => {
    if (!start) return '—';
    const m = Math.floor((new Date(end||Date.now()) - new Date(start)) / 60000);
    if (m < 60) return `${m} min`;
    return `${Math.floor(m/60)}h ${m%60}m`;
  };

  const filtered = reports.filter(r => {
    const q = search.toLowerCase();
    return (r.user?.name||'').toLowerCase().includes(q) ||
           (r.user?.phone||'').includes(search) ||
           r._id.toLowerCase().includes(q);
  });

  return (
    <div>
      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:24 }}>
        {[
          { label:'Total Reports', value: loading ? '…' : reports.length,      color:'var(--blue-light)', icon:'📋' },
          { label:'This Month',    value: loading ? '…' : reports.filter(r=>new Date(r.resolvedAt||r.createdAt) > new Date(Date.now()-30*86400000)).length, color:'var(--red-light)', icon:'📅' },
          { label:'Avg Duration',  value: loading ? '…' : (() => {
            const valid = reports.filter(r=>r.resolvedAt);
            if (!valid.length) return '—';
            const avg = valid.reduce((s,r) => s + (new Date(r.resolvedAt)-new Date(r.createdAt)), 0) / valid.length / 60000;
            return `${Math.round(avg)}m`;
          })(), color:'#66BB6A', icon:'⏱' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding:'18px 22px', display:'flex', alignItems:'center', gap:16 }}>
            <div style={{ fontSize:30 }}>{s.icon}</div>
            <div>
              <div style={{ fontFamily:'Teko,sans-serif', fontSize:36, color:s.color, lineHeight:1 }}>{s.value}</div>
              <div style={{ fontSize:11, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.08em', fontWeight:700 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display:'flex', gap:12, marginBottom:18, alignItems:'center' }}>
        <input
          className="input"
          placeholder="Search by name, phone, case ID…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex:1, maxWidth:360 }}
        />
        <div style={{ marginLeft:'auto', fontFamily:'JetBrains Mono', fontSize:12, color:'var(--text-muted)', background:'var(--surface-2)', padding:'6px 12px', borderRadius:8, border:'1px solid var(--border)' }}>
          {filtered.length} reports
        </div>
        <button onClick={fetchReports} className="btn btn-ghost btn-sm">↻ Refresh</button>
      </div>

      {error && (
        <div style={{ background:'var(--red-muted)', border:'1px solid rgba(198,40,40,0.3)', borderRadius:10, padding:'11px 16px', marginBottom:16, color:'var(--red-light)', fontSize:13, display:'flex', gap:10, alignItems:'center' }}>
          ⚠ {error}
          <button onClick={fetchReports} style={{ marginLeft:'auto', background:'var(--red)', color:'white', border:'none', borderRadius:6, padding:'4px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>Retry</button>
        </div>
      )}

      {/* Table */}
      <div className="card">
        {loading ? (
          <div style={{ padding:24, display:'flex', flexDirection:'column', gap:10 }}>
            {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height:52, borderRadius:8 }}/>)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding:'64px 20px', textAlign:'center', color:'var(--text-muted)' }}>
            <div style={{ fontSize:44, marginBottom:14 }}>📄</div>
            <div style={{ fontFamily:'Teko,sans-serif', fontSize:26, marginBottom:8 }}>
              {reports.length === 0 ? 'No Resolved Cases Yet' : 'No Reports Match Search'}
            </div>
            <div style={{ fontSize:13 }}>
              {reports.length === 0
                ? 'Reports are generated for resolved SOS cases'
                : 'Try a different search term'
              }
            </div>
          </div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Victim</th>
                  <th>Phone</th>
                  <th>Location</th>
                  <th>Triggered</th>
                  <th>Resolved</th>
                  <th>Duration</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r._id} style={{ cursor:'pointer' }} onClick={() => setSelected(selected?._id === r._id ? null : r)}>
                    <td><span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'var(--blue-light)', fontWeight:700 }}>#{r._id?.slice(-8).toUpperCase()}</span></td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                        <div style={{ width:30, height:30, borderRadius:8, background:'var(--surface-2)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:13, color:'var(--text-secondary)', border:'1px solid var(--border)' }}>
                          {r.user?.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span style={{ fontWeight:700, color:'var(--text-primary)', fontSize:14 }}>{r.user?.name || '—'}</span>
                      </div>
                    </td>
                    <td style={{ fontFamily:'JetBrains Mono', fontSize:12 }}>{r.user?.phone || '—'}</td>
                    <td style={{ fontSize:12, maxWidth:180 }}>{r.location?.address || `${r.location?.latitude?.toFixed(3)}, ${r.location?.longitude?.toFixed(3)}` || '—'}</td>
                    <td style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'var(--text-muted)', whiteSpace:'nowrap' }}>{fmtDate(r.createdAt)}</td>
                    <td style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'#66BB6A',           whiteSpace:'nowrap' }}>{fmtDate(r.resolvedAt)}</td>
                    <td>
                      <span style={{ fontFamily:'Teko,sans-serif', fontSize:18, color:'var(--blue-light)' }}>
                        {duration(r.createdAt, r.resolvedAt)}
                      </span>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => downloadPdf(r._id)}
                        disabled={downloading === r._id}
                        className="btn btn-blue btn-sm"
                        style={{ fontSize:11 }}
                      >
                        {downloading === r._id ? (
                          <span style={{ display:'flex', gap:6, alignItems:'center' }}>
                            <span style={{ width:12, height:12, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}/>
                            Generating…
                          </span>
                        ) : '⬇ PDF Report'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Expanded detail */}
            {selected && (
              <div style={{ padding:'20px 24px', borderTop:'1px solid var(--border)', background:'var(--surface-2)', animation:'fade-in 0.2s ease' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                  <h3 style={{ fontSize:20, margin:0 }}>Case Detail — #{selected._id?.slice(-8).toUpperCase()}</h3>
                  <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:18 }}>✕</button>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
                  {[
                    ['Victim',        selected.user?.name || '—'],
                    ['Phone',         selected.user?.phone || '—'],
                    ['Age',           selected.user?.age || '—'],
                    ['Gender',        selected.user?.gender || '—'],
                    ['Address',       selected.user?.address || '—'],
                    ['Trigger Method',selected.triggerMethod],
                    ['Latitude',      selected.location?.latitude?.toFixed(6) || '—'],
                    ['Longitude',     selected.location?.longitude?.toFixed(6) || '—'],
                    ['Notes',         selected.notes || 'None'],
                    ['Authority',     selected.assignedAuthority?.name || 'Unassigned'],
                    ['Case Duration', duration(selected.createdAt, selected.resolvedAt)],
                    ['Full Case ID',  selected._id],
                  ].map(([l,v]) => (
                    <div key={l} style={{ background:'var(--surface)', padding:'10px 12px', borderRadius:9, border:'1px solid var(--border)' }}>
                      <div style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginBottom:3 }}>{l}</div>
                      <div style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)', wordBreak:'break-all', fontFamily: l==='Full Case ID'||l==='Latitude'||l==='Longitude' ? 'JetBrains Mono' : 'inherit', fontSize: l==='Full Case ID'?10:12 }}>{String(v)}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop:16, display:'flex', gap:10 }}>
                  <button onClick={() => downloadPdf(selected._id)} disabled={downloading===selected._id} className="btn btn-blue">
                    ⬇ Download Full PDF Report
                  </button>
                  {selected.location?.latitude && (
                    <a href={`https://www.google.com/maps?q=${selected.location.latitude},${selected.location.longitude}`} target="_blank" rel="noreferrer" className="btn btn-ghost-blue">
                      🗺 View on Maps
                    </a>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}