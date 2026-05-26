import React, { useState, useEffect } from 'react';
import { usersAPI, sosAPI, smsAPI } from '../services/api';

function StatCard({ label, value, sub, accent, icon, loading }) {
  return (
    <div className="card" style={{ padding:'22px 24px', position:'relative', overflow:'hidden', transition:'transform 0.2s,box-shadow 0.2s' }}
      onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='var(--shadow-lg)'; }}
      onMouseLeave={e=>{ e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}>
      <div style={{ position:'absolute', top:0, left:0, width:4, height:'100%', background:accent, borderRadius:'10px 0 0 10px' }}/>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
        <div style={{ fontSize:10, fontWeight:700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.1em' }}>{label}</div>
        <div style={{ fontSize:22, opacity:0.7 }}>{icon}</div>
      </div>
      {loading
        ? <div className="skeleton" style={{ height:40, width:'60%', marginBottom:8 }}/>
        : <div style={{ fontFamily:'Bebas Neue', fontSize:42, color:'var(--text-primary)', lineHeight:1 }}>{value ?? '—'}</div>
      }
      {sub && <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:6 }}>{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [data,    setData]    = useState(null);
  const [alerts,  setAlerts]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [time,    setTime]    = useState(new Date());

  useEffect(() => { const t = setInterval(()=>setTime(new Date()),1000); return ()=>clearInterval(t); }, []);
  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true); setError(null);
    try {
      // /api/users/analytics  →  { data: { users:{total,active,blocked}, alerts:{total,active,resolved} } }
      // /api/sos/all-alerts   →  { success, count, data: [...] }
      // /api/sms/stats        →  { success, data: { totalSent, totalDelivered, totalFailed, totalPending, total } }
      const [analyticsRes, alertsRes, smsRes] = await Promise.allSettled([
        usersAPI.analytics(),
        sosAPI.getAll(),
        smsAPI.getStats(),
      ]);

      const analytics = analyticsRes.status === 'fulfilled' ? analyticsRes.value?.data : null;
      const allAlerts = alertsRes.status  === 'fulfilled' ? (alertsRes.value?.data || []) : [];
      const smsStats  = smsRes.status     === 'fulfilled' ? smsRes.value?.data : null;

      setData({ analytics, smsStats });
      setAlerts([...allAlerts].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,8));
    } catch (e) {
      setError('Backend not reachable. Start node server.js first.');
    } finally {
      setLoading(false);
    }
  };

  const fmtTime = (iso) => {
    if (!iso) return '—';
    const diff = Math.floor((Date.now()-new Date(iso))/60000);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff/60)}h ago`;
    return new Date(iso).toLocaleDateString('en-IN',{day:'2-digit',month:'short'});
  };

  const statusBadge = (s) => ({
    active:      { cls:'badge-red',    label:'● Active'     },
    on_the_way:  { cls:'badge-orange', label:'⚡ On way'    },
    resolved:    { cls:'badge-green',  label:'✓ Resolved'   },
    false_alarm: { cls:'badge-grey',   label:'✗ False alarm'},
  }[s] || { cls:'badge-grey', label: s });

  const u = data?.analytics?.users   || {};
  const a = data?.analytics?.alerts  || {};
  const s = data?.smsStats           || {};
  const activeCount = a.active || 0;
  const deliveryRate = (s.total||0) > 0 ? (((s.totalSent+s.totalDelivered)/(s.total))*100).toFixed(1) : '0.0';

  return (
    <div>
      {error && (
        <div style={{ background:'var(--warning-bg)', border:'1px solid rgba(230,81,0,0.3)', borderRadius:12, padding:'12px 18px', marginBottom:20, color:'var(--warning)', fontSize:13, display:'flex', alignItems:'center', gap:10 }}>
          ⚠ {error}
          <button onClick={fetchAll} style={{ marginLeft:'auto', background:'var(--warning)', color:'white', border:'none', borderRadius:7, padding:'5px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>Retry</button>
        </div>
      )}

      {!loading && activeCount > 0 && (
        <div style={{ background:'var(--red)', borderRadius:12, padding:'13px 20px', marginBottom:22, display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:9, height:9, background:'white', borderRadius:'50%', animation:'blink 1s infinite' }}/>
          <span style={{ color:'white', fontWeight:700, fontSize:14 }}>🚨 {activeCount} ACTIVE SOS ALERT{activeCount>1?'S':''} — Immediate attention required</span>
        </div>
      )}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <p style={{ fontSize:13, color:'var(--text-muted)' }}>Live data from MongoDB Atlas</p>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={fetchAll} style={{ background:'var(--red-muted)', border:'1px solid var(--border-strong)', borderRadius:8, padding:'6px 12px', cursor:'pointer', color:'var(--red)', fontSize:12, fontWeight:700 }}>↻ Refresh</button>
          <div style={{ fontFamily:'JetBrains Mono', fontSize:12, color:'var(--red)', background:'var(--red-muted)', padding:'6px 14px', borderRadius:8, border:'1px solid var(--border-strong)', display:'flex', alignItems:'center', gap:6 }}>
            <div style={{ width:6, height:6, background:'var(--red)', borderRadius:'50%', animation:'blink 1.4s infinite' }}/>
            {time.toLocaleTimeString('en-IN')}
          </div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:26 }}>
        <StatCard label="Total Users"     value={u.total}    sub={`${u.active??'—'} active · ${u.blocked??'—'} blocked`}  accent="var(--red)"     icon="👤" loading={loading}/>
        <StatCard label="Total Alerts"    value={a.total}    sub={`${a.active??'—'} active · ${a.resolved??'—'} resolved`} accent="#E65100"       icon="🚨" loading={loading}/>
        <StatCard label="SMS Sent"        value={s.total}    sub={`${s.totalFailed??'—'} failed · ${deliveryRate}% rate`}  accent="var(--success)" icon="📱" loading={loading}/>
        <StatCard label="Resolved Alerts" value={a.resolved} sub="total resolved incidents"                                accent="var(--info)"   icon="✅" loading={loading}/>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>
        <div className="card">
          <div style={{ padding:'16px 20px 14px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h3 style={{ fontSize:18, margin:0 }}>Recent SOS Alerts</h3>
            <span style={{ fontSize:11, color:'var(--text-muted)', fontFamily:'JetBrains Mono' }}>{alerts.length} records</span>
          </div>
          {loading ? (
            <div style={{ padding:20, display:'flex', flexDirection:'column', gap:10 }}>
              {[1,2,3,4].map(i=><div key={i} className="skeleton" style={{ height:44, borderRadius:8 }}/>)}
            </div>
          ) : alerts.length === 0 ? (
            <div style={{ padding:'48px 20px', textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>No SOS alerts in database yet</div>
          ) : (
            <table className="table">
              <thead><tr><th>ID</th><th>User</th><th>Location</th><th>When</th><th>Method</th><th>Status</th></tr></thead>
              <tbody>
                {alerts.map(a => {
                  const badge = statusBadge(a.status);
                  return (
                    <tr key={a._id}>
                      <td><span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'var(--red)' }}>{a._id.slice(-6).toUpperCase()}</span></td>
                      <td style={{ fontWeight:600, color:'var(--text-primary)' }}>{a.user?.name || a.user?.phone || '—'}</td>
                      <td style={{ fontSize:12 }}>{a.location?.address || `${a.location?.latitude?.toFixed(3)},${a.location?.longitude?.toFixed(3)}`}</td>
                      <td style={{ color:'var(--text-muted)', fontSize:12 }}>{fmtTime(a.createdAt)}</td>
                      <td><span className="badge badge-grey" style={{ fontSize:10 }}>{a.triggerMethod}</span></td>
                      <td><span className={`badge ${badge.cls}`} style={{ fontSize:10 }}>{badge.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="card" style={{ padding:20 }}>
            <h3 style={{ fontSize:18, marginBottom:16 }}>System Status</h3>
            {[
              { label:'Backend API',     detail:'localhost:5000', ok:!error },
              { label:'MongoDB Atlas',   detail:'silentsos db',   ok:!error },
              { label:'SMS (Fast2SMS)',  detail:'provider',       ok:true   },
              { label:'Socket.IO',       detail:'real-time',      ok:!error },
            ].map(s=>(
              <div key={s.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                <div><div style={{ fontSize:13, fontWeight:600 }}>{s.label}</div><div style={{ fontSize:11, color:'var(--text-muted)' }}>{s.detail}</div></div>
                <span className={`badge badge-${s.ok?'green':'red'}`}>{s.ok?'● Online':'✗ Down'}</span>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding:20, background:'linear-gradient(135deg,var(--red-deep),var(--red-dark))' }}>
            <h3 style={{ fontSize:18, color:'white', marginBottom:6 }}>Live DB Counts</h3>
            <p style={{ fontSize:11, color:'rgba(255,255,255,0.5)', marginBottom:14 }}>From MongoDB Atlas</p>
            {loading
              ? [1,2,3,4].map(i=><div key={i} className="skeleton" style={{ height:20, marginBottom:8, background:'rgba(255,255,255,0.1)' }}/>)
              : [['Total Users',u.total??'—'],['Active Users',u.active??'—'],['Total Alerts',a.total??'—'],['SMS Logs',s.total??'—']].map(([l,v])=>(
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ fontSize:13, color:'rgba(255,255,255,0.7)' }}>{l}</span>
                  <span style={{ fontFamily:'Bebas Neue', fontSize:20, color:'white', lineHeight:1 }}>{v}</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}