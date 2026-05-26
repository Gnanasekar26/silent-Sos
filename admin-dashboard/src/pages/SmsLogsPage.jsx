import React, { useState, useEffect } from 'react';
import { smsAPI } from '../services/api';

export default function SmsLogsPage() {
  const [logs,     setLogs]     = useState([]);
  const [stats,    setStats]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [filter,   setFilter]   = useState('all');
  const [search,   setSearch]   = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(()=>{ fetchAll(); },[]);

  const fetchAll = async () => {
    setLoading(true); setError(null);
    try {
      // GET /api/sms/logs  →  { success, total, data:[...] }
      // GET /api/sms/stats →  { success, data:{ totalSent, totalDelivered, totalFailed, totalPending, total } }
      const params = filter!=='all' ? { status:filter } : {};
      const [logsRes, statsRes] = await Promise.allSettled([
        smsAPI.getLogs({ ...params, limit:500 }),
        smsAPI.getStats(),
      ]);
      if (logsRes.status==='fulfilled') {
        const list = logsRes.value?.data || [];
        setLogs([...list].sort((a,b)=>new Date(b.sentAt)-new Date(a.sentAt)));
      }
      if (statsRes.status==='fulfilled') setStats(statsRes.value?.data);
    } catch { setError('Cannot load SMS logs. Is backend running?'); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ if(!loading) fetchAll(); },[filter]);

  const fmtTime = (iso) => iso ? new Date(iso).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) : '—';

  const filtered = logs.filter(l=>{
    const q=search.toLowerCase();
    return l.recipientPhone?.includes(search) ||
           l.message?.toLowerCase().includes(q) ||
           l._id?.toLowerCase().includes(q);
  });

  const statusBadge = (s) => ({
    sent:      { cls:'badge-blue',  label:'✓ Sent'      },
    delivered: { cls:'badge-green', label:'✓ Delivered' },
    failed:    { cls:'badge-red',   label:'✗ Failed'    },
    pending:   { cls:'badge-grey',  label:'○ Pending'   },
  }[s]||{ cls:'badge-grey', label:s });

  // stats from /api/sms/stats
  const s = stats || {};
  const total = (s.totalSent||0)+(s.totalFailed||0)+(s.totalPending||0);
  const delivered = s.totalDelivered||0;
  const rate = total>0 ? (((s.totalSent||0)+delivered)/total*100).toFixed(1) : '0.0';

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:22 }}>
        {[
          { label:'Total Sent',    value:loading?'…':(s.totalSent??0),      icon:'📤', color:'var(--info)'    },
          { label:'Delivered',     value:loading?'…':delivered,              icon:'✅', color:'var(--success)' },
          { label:'Failed',        value:loading?'…':(s.totalFailed??0),    icon:'❌', color:'var(--red)'     },
          { label:'Delivery Rate', value:loading?'…':`${rate}%`,            icon:'📊', color:'var(--warning)' },
        ].map(st=>(
          <div key={st.label} className="card" style={{ padding:'16px 20px', display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ fontSize:28 }}>{st.icon}</div>
            <div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:30, color:st.color, lineHeight:1 }}>{st.value}</div>
              <div style={{ fontSize:10, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', fontWeight:700 }}>{st.label}</div>
            </div>
          </div>
        ))}
      </div>

      {error&&<div style={{ background:'var(--warning-bg)', border:'1px solid rgba(230,81,0,0.3)', borderRadius:10, padding:'11px 16px', marginBottom:16, color:'var(--warning)', fontSize:13, display:'flex', gap:10, alignItems:'center' }}>⚠ {error}<button onClick={fetchAll} style={{ marginLeft:'auto', background:'var(--warning)', color:'white', border:'none', borderRadius:6, padding:'4px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>Retry</button></div>}

      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        <input className="input" placeholder="Search phone, message…" value={search} onChange={e=>setSearch(e.target.value)} style={{ flex:1, maxWidth:320 }}/>
        <div style={{ display:'flex', gap:6 }}>
          {['all','sent','delivered','failed','pending'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className="btn btn-sm" style={{ background:filter===f?'var(--red)':'white', color:filter===f?'white':'var(--text-secondary)', border:filter===f?'none':'1.5px solid var(--border-strong)', textTransform:'capitalize', fontSize:11 }}>{f}</button>
          ))}
        </div>
        <div style={{ marginLeft:'auto', fontFamily:'JetBrains Mono', fontSize:12, color:'var(--text-muted)', alignSelf:'center' }}>{filtered.length} records</div>
        <button onClick={fetchAll} className="btn btn-ghost btn-sm">↻ Refresh</button>
      </div>

      <div className="card">
        {loading?(
          <div style={{ padding:20, display:'flex', flexDirection:'column', gap:10 }}>
            {[1,2,3,4].map(i=><div key={i} className="skeleton" style={{ height:48, borderRadius:8 }}/>)}
          </div>
        ):filtered.length===0?(
          <div style={{ padding:'52px 20px', textAlign:'center', color:'var(--text-muted)', fontSize:14 }}>
            {logs.length===0?'No SMS logs in database yet':'No logs match this filter'}
          </div>
        ):(
          <table className="table">
            <thead><tr><th>ID</th><th>Alert</th><th>Recipient</th><th>Message</th><th>Status</th><th>Provider</th><th>Sent At</th></tr></thead>
            <tbody>
              {filtered.map(log=>{
                const badge=statusBadge(log.status);
                const isExp=expanded===log._id;
                return (
                  <React.Fragment key={log._id}>
                    <tr onClick={()=>setExpanded(isExp?null:log._id)} style={{ cursor:'pointer' }}>
                      <td><span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'var(--text-muted)' }}>{log._id.slice(-6).toUpperCase()}</span></td>
                      <td><span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:log.sosAlert?'var(--red)':'var(--text-muted)' }}>{log.sosAlert?`#${String(log.sosAlert?._id||log.sosAlert).slice(-6).toUpperCase()}`:'—'}</span></td>
                      <td style={{ fontFamily:'JetBrains Mono', fontSize:12 }}>{log.recipientPhone}</td>
                      <td style={{ maxWidth:260 }}><span style={{ fontSize:12, color:'var(--text-muted)' }}>{log.message?.substring(0,55)}{log.message?.length>55?'…':''}</span></td>
                      <td><span className={`badge ${badge.cls}`} style={{ fontSize:10 }}>{badge.label}</span></td>
                      <td><span className="badge badge-grey" style={{ fontSize:10, textTransform:'capitalize' }}>{log.provider}</span></td>
                      <td style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'var(--text-muted)', whiteSpace:'nowrap' }}>{fmtTime(log.sentAt)}</td>
                    </tr>
                    {isExp&&(
                      <tr>
                        <td colSpan={7} style={{ background:'var(--grey-100)', padding:'14px 18px' }}>
                          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                            <div>
                              <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--text-muted)', marginBottom:6 }}>Full Message</div>
                              <div style={{ fontFamily:'JetBrains Mono', fontSize:12, color:'var(--text-secondary)', lineHeight:1.6 }}>{log.message}</div>
                            </div>
                            <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                              {[['Sender',log.sender?.name||log.sender?.phone||'—'],['Provider ID',log.providerMessageId||'—'],['Error',log.errorMessage||'—']].map(([l,v])=>(
                                <div key={l} style={{ display:'flex', gap:8 }}>
                                  <span style={{ fontSize:10, fontWeight:700, color:'var(--text-muted)', minWidth:80 }}>{l}:</span>
                                  <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'var(--text-secondary)', wordBreak:'break-all' }}>{v}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}