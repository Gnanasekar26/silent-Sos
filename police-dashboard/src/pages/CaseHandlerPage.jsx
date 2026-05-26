import React, { useState, useEffect } from 'react';
import { sosAPI } from '../services/api';

const STATUS_CONFIG = {
  active:      { label:'Active',      color:'var(--red-light)',  bg:'var(--red-muted)',   icon:'🚨', step:1 },
  on_the_way:  { label:'On The Way',  color:'var(--blue-light)', bg:'var(--blue-muted)',  icon:'🚔', step:2 },
  resolved:    { label:'Resolved',    color:'#66BB6A',           bg:'var(--green-bg)',    icon:'✅', step:3 },
  false_alarm: { label:'False Alarm', color:'var(--text-muted)', bg:'rgba(255,255,255,0.05)', icon:'✗', step:0 },
};

function ProgressBar({ status }) {
  const step = STATUS_CONFIG[status]?.step || 0;
  const steps = ['SOS Triggered', 'Officer Dispatched', 'Case Resolved'];
  return (
    <div style={{ display:'flex', alignItems:'center', gap:0, marginTop:10 }}>
      {steps.map((s, i) => {
        const done  = i < step;
        const active = i === step - 1;
        return (
          <React.Fragment key={s}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: done || active
                  ? (i === 0 ? 'var(--red)' : i === 1 ? 'var(--blue)' : 'var(--green)')
                  : 'var(--surface-3)',
                border: active ? '2px solid white' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
                color: done || active ? 'white' : 'var(--text-muted)',
                transition: 'all 0.3s',
              }}>
                {done ? '✓' : i + 1}
              </div>
              <div style={{ fontSize:9, color: done||active ? 'var(--text-secondary)' : 'var(--text-muted)', letterSpacing:'0.05em', textAlign:'center', whiteSpace:'nowrap' }}>
                {s}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                flex:1, height:2, margin:'0 6px', marginBottom:18,
                background: i < step - 1
                  ? 'linear-gradient(90deg, var(--red), var(--blue))'
                  : 'var(--surface-3)',
                transition: 'background 0.3s',
              }}/>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function CaseCard({ alert, onUpdateStatus, saving }) {
  const cfg = STATUS_CONFIG[alert.status] || STATUS_CONFIG.false_alarm;

  const fmtTime = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
  };

  const duration = (start, end) => {
    const s = new Date(start), e = end ? new Date(end) : new Date();
    const m = Math.floor((e - s) / 60000);
    if (m < 60) return `${m}m`;
    return `${Math.floor(m/60)}h ${m%60}m`;
  };

  return (
    <div className="card" style={{
      padding: 22, marginBottom: 14,
      borderLeft: `4px solid ${cfg.color}`,
      background: 'var(--surface)',
      transition: 'transform 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='var(--shadow-md)'; }}
      onMouseLeave={e=>{ e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}
    >
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:14 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{
            width:44, height:44, borderRadius:11,
            background: cfg.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20,
          }}>
            {cfg.icon}
          </div>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
              <span style={{ fontFamily:'JetBrains Mono', fontSize:12, color:cfg.color, fontWeight:700 }}>
                CASE #{alert._id?.slice(-8).toUpperCase()}
              </span>
              <span style={{ padding:'2px 8px', borderRadius:20, background:cfg.bg, color:cfg.color, fontSize:11, fontWeight:700, letterSpacing:'0.05em' }}>
                {cfg.icon} {cfg.label}
              </span>
            </div>
            <div style={{ fontSize:17, fontWeight:700, color:'var(--text-primary)' }}>
              {alert.user?.name || alert.user?.phone || 'Unknown Victim'}
            </div>
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:4 }}>Duration</div>
          <div style={{ fontFamily:'Teko,sans-serif', fontSize:24, color: alert.status==='resolved' ? '#66BB6A' : 'var(--red-light)', letterSpacing:'0.05em' }}>
            {duration(alert.createdAt, alert.resolvedAt)}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <ProgressBar status={alert.status}/>

      {/* Details grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, margin:'18px 0' }}>
        {[
          ['Phone',    alert.user?.phone || '—'],
          ['Location', alert.location?.address || `${alert.location?.latitude?.toFixed(4)}, ${alert.location?.longitude?.toFixed(4)}` || '—'],
          ['Triggered',fmtTime(alert.createdAt)],
          ['Method',   alert.triggerMethod],
        ].map(([l,v]) => (
          <div key={l} style={{ background:'var(--surface-2)', padding:'10px 12px', borderRadius:8 }}>
            <div style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)', marginBottom:3 }}>{l}</div>
            <div style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', wordBreak:'break-word' }}>{String(v)}</div>
          </div>
        ))}
      </div>

      {/* Notes */}
      {alert.notes && (
        <div style={{ background:'var(--surface-2)', padding:'10px 14px', borderRadius:8, marginBottom:14, fontSize:13, color:'var(--text-secondary)', borderLeft:'3px solid var(--blue)' }}>
          📝 {alert.notes}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
        {alert.status === 'active' && (
          <button onClick={() => onUpdateStatus(alert._id, 'on_the_way')} disabled={saving} className="btn btn-blue btn-sm">
            🚔 Accept & En Route
          </button>
        )}
        {(alert.status === 'active' || alert.status === 'on_the_way') && (
          <button onClick={() => onUpdateStatus(alert._id, 'resolved')} disabled={saving} className="btn btn-success btn-sm">
            ✅ Mark Resolved
          </button>
        )}
        {(alert.status === 'active' || alert.status === 'on_the_way') && (
          <button onClick={() => onUpdateStatus(alert._id, 'false_alarm')} disabled={saving} className="btn btn-sm" style={{ background:'var(--surface-3)', color:'var(--text-muted)', border:'1px solid var(--border)' }}>
            ✗ False Alarm
          </button>
        )}
        {alert.location?.latitude && (
          <a
            href={`https://www.google.com/maps?q=${alert.location.latitude},${alert.location.longitude}`}
            target="_blank" rel="noreferrer"
            className="btn btn-ghost-blue btn-sm"
          >
            🗺 Open in Maps
          </a>
        )}
        {alert.user?.phone && (
          <a href={`tel:${alert.user.phone}`} className="btn btn-ghost btn-sm">📞 Call Victim</a>
        )}
      </div>
    </div>
  );
}

export default function CaseHandlerPage() {
  const [alerts,  setAlerts]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [filter,  setFilter]  = useState('active');
  const [saving,  setSaving]  = useState(false);

  useEffect(() => { fetchAlerts(); }, []);

  const fetchAlerts = async () => {
    setLoading(true); setError(null);
    try {
      const res  = await sosAPI.getAll();
      const list = [...(res?.data || [])].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAlerts(list);
    } catch { setError('Cannot load cases. Is backend running?'); }
    finally   { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    setSaving(true);
    try {
      await sosAPI.updateStatus(id, status);
      setAlerts(prev => prev.map(a => a._id === id ? {
        ...a, status,
        resolvedAt: status === 'resolved' ? new Date().toISOString() : a.resolvedAt,
      } : a));
    } catch { alert('Failed to update case status.'); }
    finally { setSaving(false); }
  };

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.status === filter);

  const counts = {
    active:     alerts.filter(a=>a.status==='active').length,
    on_the_way: alerts.filter(a=>a.status==='on_the_way').length,
    resolved:   alerts.filter(a=>a.status==='resolved').length,
    all:        alerts.length,
  };

  return (
    <div>
      {error && (
        <div style={{ background:'var(--red-muted)', border:'1px solid rgba(198,40,40,0.3)', borderRadius:10, padding:'11px 16px', marginBottom:16, color:'var(--red-light)', fontSize:13, display:'flex', gap:10, alignItems:'center' }}>
          ⚠ {error}
          <button onClick={fetchAlerts} style={{ marginLeft:'auto', background:'var(--red)', color:'white', border:'none', borderRadius:6, padding:'4px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>Retry</button>
        </div>
      )}

      {/* Summary strip */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:22 }}>
        {[
          { label:'Active',     count:counts.active,     color:'var(--red)',        bg:'var(--red-muted)'  },
          { label:'En Route',   count:counts.on_the_way, color:'var(--blue-light)', bg:'var(--blue-muted)' },
          { label:'Resolved',   count:counts.resolved,   color:'#66BB6A',           bg:'var(--green-bg)'   },
          { label:'Total Cases',count:counts.all,        color:'var(--text-secondary)', bg:'var(--surface-2)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding:'16px 20px', display:'flex', gap:14, alignItems:'center', border:`1px solid var(--border)` }}>
            <div style={{ fontFamily:'Teko,sans-serif', fontSize:38, color:s.color, lineHeight:1 }}>{loading?'—':s.count}</div>
            <div style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.08em' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        {[
          { key:'active',     label:`Active (${counts.active})` },
          { key:'on_the_way', label:`En Route (${counts.on_the_way})` },
          { key:'resolved',   label:`Resolved (${counts.resolved})` },
          { key:'all',        label:`All Cases (${counts.all})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className="btn btn-sm" style={{
            background: filter===f.key ? (f.key==='active'?'var(--red)':f.key==='on_the_way'?'var(--blue)':f.key==='resolved'?'var(--green)':'var(--surface-3)') : 'var(--surface-2)',
            color: filter===f.key ? 'white' : 'var(--text-muted)',
            border: `1px solid ${filter===f.key ? 'transparent' : 'var(--border)'}`,
          }}>{f.label}</button>
        ))}
        <button onClick={fetchAlerts} className="btn btn-ghost btn-sm" style={{ marginLeft:'auto' }}>↻ Refresh</button>
      </div>

      {/* Cases */}
      {loading ? (
        [1,2,3].map(i => <div key={i} className="skeleton" style={{ height:220, borderRadius:14, marginBottom:14 }}/>)
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'64px 20px', color:'var(--text-muted)' }}>
          <div style={{ fontSize:44, marginBottom:14 }}>📋</div>
          <div style={{ fontFamily:'Teko,sans-serif', fontSize:26, marginBottom:8 }}>No {filter === 'all' ? '' : filter.replace('_',' ')} Cases</div>
          <div style={{ fontSize:13 }}>Cases will appear here when SOS alerts are triggered</div>
        </div>
      ) : (
        filtered.map(a => (
          <CaseCard key={a._id} alert={a} onUpdateStatus={updateStatus} saving={saving} />
        ))
      )}
    </div>
  );
}