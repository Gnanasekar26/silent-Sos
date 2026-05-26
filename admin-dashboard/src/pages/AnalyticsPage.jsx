import React, { useState, useEffect } from 'react';
import { usersAPI, sosAPI, smsAPI } from '../services/api';
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active||!payload?.length) return null;
  return (
    <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:8, padding:'10px 14px', boxShadow:'var(--shadow-md)', fontSize:12 }}>
      <div style={{ fontWeight:700, marginBottom:6 }}>{label}</div>
      {payload.map(p=><div key={p.name} style={{ color:p.color, display:'flex', gap:10, justifyContent:'space-between' }}><span>{p.name}</span><span style={{ fontWeight:700 }}>{p.value}</span></div>)}
    </div>
  );
};

export default function AnalyticsPage() {
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [kpis,        setKpis]        = useState({});
  const [alertsByDay, setAlertsByDay] = useState([]);
  const [userGrowth,  setUserGrowth]  = useState([]);
  const [statusDist,  setStatusDist]  = useState([]);
  const [triggerDist, setTriggerDist] = useState([]);
  const [hourDist,    setHourDist]    = useState([]);

  useEffect(()=>{ fetchData(); },[]);

  const fetchData = async () => {
    setLoading(true); setError(null);
    try {
      // /api/users/analytics → { data:{ users:{total,active,blocked}, alerts:{total,active,resolved}, monthlyAlerts:[{_id:{year,month},count}] } }
      // /api/sos/all-alerts  → { data:[...alerts] }
      // /api/sms/stats       → { data:{ totalSent, totalDelivered, totalFailed, total } }
      const [analyticsRes, alertsRes, smsRes] = await Promise.allSettled([
        usersAPI.analytics(),
        sosAPI.getAll(),
        smsAPI.getStats(),
      ]);

      const analytics = analyticsRes.status==='fulfilled' ? analyticsRes.value?.data : null;
      const allAlerts = alertsRes.status==='fulfilled'    ? (alertsRes.value?.data||[]) : [];
      const smsStats  = smsRes.status==='fulfilled'       ? smsRes.value?.data : null;

      // ── KPIs ──
      setKpis({
        totalUsers:   analytics?.users?.total   || 0,
        activeUsers:  analytics?.users?.active  || 0,
        totalAlerts:  analytics?.alerts?.total  || allAlerts.length,
        active:       analytics?.alerts?.active || allAlerts.filter(a=>a.status==='active').length,
        resolved:     analytics?.alerts?.resolved||allAlerts.filter(a=>a.status==='resolved').length,
        smsSent:      (smsStats?.totalSent||0)+(smsStats?.totalDelivered||0),
        smsFailed:    smsStats?.totalFailed||0,
        smsRate:      smsStats?.total>0?((((smsStats?.totalSent||0)+(smsStats?.totalDelivered||0))/smsStats.total)*100).toFixed(1):'0.0',
      });

      // ── Alerts by day (last 7 days) from raw alerts ──
      const dayLabels=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      const dayMap={};
      for(let i=6;i>=0;i--){
        const d=new Date(); d.setDate(d.getDate()-i);
        const key=`${dayLabels[d.getDay()]} ${d.getDate()}`;
        dayMap[key]={day:key,alerts:0,resolved:0};
      }
      allAlerts.forEach(a=>{
        const d=new Date(a.createdAt);
        const key=`${dayLabels[d.getDay()]} ${d.getDate()}`;
        if(dayMap[key]){ dayMap[key].alerts++; if(a.status==='resolved') dayMap[key].resolved++; }
      });
      setAlertsByDay(Object.values(dayMap));

      // ── User growth from monthlyAlerts aggregate ──
      const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      if (analytics?.monthlyAlerts?.length) {
        setUserGrowth(analytics.monthlyAlerts.map(m=>({
          month:`${months[m._id.month-1]} ${String(m._id.year).slice(2)}`,
          alerts: m.count,
        })));
      }

      // ── Status dist ──
      const sCounts={};
      allAlerts.forEach(a=>{ sCounts[a.status]=(sCounts[a.status]||0)+1; });
      setStatusDist(Object.entries(sCounts).map(([name,value],i)=>({
        name:name.replace('_',' '), value,
        color:['#C62828','#2E7D32','#E65100','#7D6363'][i]||'#9E8080',
      })));

      // ── Trigger dist ──
      const tCounts={};
      allAlerts.forEach(a=>{ tCounts[a.triggerMethod]=(tCounts[a.triggerMethod]||0)+1; });
      setTriggerDist(Object.entries(tCounts).map(([name,value],i)=>({
        name:name.charAt(0).toUpperCase()+name.slice(1), value,
        color:['#C62828','#EF5350','#FFCDD2','#B71C1C'][i]||'#9E8080',
      })));

      // ── Hour dist ──
      const hMap={};
      for(let h=0;h<24;h+=3) hMap[h]={hour:h===0?'12am':h<12?`${h}am`:h===12?'12pm':`${h-12}pm`,count:0};
      allAlerts.forEach(a=>{ const h=new Date(a.createdAt).getHours(); const b=Math.floor(h/3)*3; if(hMap[b]) hMap[b].count++; });
      setHourDist(Object.values(hMap));

    } catch { setError('Failed to load analytics. Is backend running?'); }
    finally { setLoading(false); }
  };

  const ChartCard = ({ title, children, span=1 }) => (
    <div className="card" style={{ padding:'20px', gridColumn:`span ${span}` }}>
      <h3 style={{ fontSize:16, marginBottom:16 }}>{title}</h3>
      {loading ? <div className="skeleton" style={{ height:200, borderRadius:8 }}/> : children}
    </div>
  );

  return (
    <div>
      {error&&<div style={{ background:'var(--warning-bg)', border:'1px solid rgba(230,81,0,0.3)', borderRadius:10, padding:'11px 16px', marginBottom:18, color:'var(--warning)', fontSize:13, display:'flex', gap:10, alignItems:'center' }}>⚠ {error}<button onClick={fetchData} style={{ marginLeft:'auto', background:'var(--warning)', color:'white', border:'none', borderRadius:6, padding:'4px 12px', cursor:'pointer', fontSize:12, fontWeight:700 }}>Retry</button></div>}

      {/* KPI strip */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:12, marginBottom:22 }}>
        {[
          ['Total Alerts',  kpis.totalAlerts],
          ['Active',        kpis.active],
          ['Resolved',      kpis.resolved],
          ['Total Users',   kpis.totalUsers],
          ['SMS Sent',      kpis.smsSent],
          ['Delivery Rate', kpis.smsRate?`${kpis.smsRate}%`:'—'],
        ].map(([l,v])=>(
          <div key={l} className="card" style={{ padding:'14px 16px', textAlign:'center' }}>
            {loading ? <div className="skeleton" style={{ height:32, marginBottom:6 }}/> : <div style={{ fontFamily:'Bebas Neue', fontSize:32, color:'var(--red)', lineHeight:1 }}>{v??'—'}</div>}
            <div style={{ fontSize:10, fontWeight:700, color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.06em', marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:20, marginBottom:20 }}>
        <ChartCard title="Alerts — Last 7 Days" span={2}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={alertsByDay} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="day" tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Legend wrapperStyle={{ fontSize:12 }}/>
              <Bar dataKey="alerts"   name="Triggered" fill="#C62828" radius={[4,4,0,0]}/>
              <Bar dataKey="resolved" name="Resolved"  fill="#2E7D32" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Alert Trend">
          {userGrowth.length===0
            ? <div style={{ height:200, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)', fontSize:13 }}>No monthly data yet</div>
            : <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={userGrowth}>
                  <defs><linearGradient id="ug" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C62828" stopOpacity={0.2}/><stop offset="100%" stopColor="#C62828" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
                  <XAxis dataKey="month" tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false} allowDecimals={false}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Area type="monotone" dataKey="alerts" name="Alerts" stroke="#C62828" strokeWidth={2.5} fill="url(#ug)"/>
                </AreaChart>
              </ResponsiveContainer>
          }
        </ChartCard>

        <ChartCard title="Alert Status Distribution">
          {statusDist.length===0
            ? <div style={{ height:200, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)', fontSize:13 }}>No data yet</div>
            : <div style={{ display:'flex', alignItems:'center', gap:20 }}>
                <ResponsiveContainer width={160} height={160}>
                  <PieChart><Pie data={statusDist} cx="50%" cy="50%" innerRadius={40} outerRadius={68} paddingAngle={3} dataKey="value">{statusDist.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie><Tooltip formatter={v=>`${v} alerts`}/></PieChart>
                </ResponsiveContainer>
                <div style={{ flex:1, display:'flex', flexDirection:'column', gap:10 }}>
                  {statusDist.map(t=>(
                    <div key={t.name} style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:10, height:10, borderRadius:3, background:t.color }}/>
                      <div style={{ flex:1, fontSize:12, color:'var(--text-secondary)', textTransform:'capitalize' }}>{t.name}</div>
                      <div style={{ fontFamily:'Bebas Neue', fontSize:20, color:t.color }}>{t.value}</div>
                    </div>
                  ))}
                </div>
              </div>
          }
        </ChartCard>

        <ChartCard title="Alerts by Hour of Day">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={hourDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="hour" tick={{ fontSize:10, fill:'var(--text-muted)' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Line type="monotone" dataKey="count" name="Alerts" stroke="#C62828" strokeWidth={2.5} dot={{ fill:'#C62828',r:4 }} activeDot={{ r:6 }}/>
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Trigger Method Breakdown" span={2}>
          {triggerDist.length===0
            ? <div style={{ height:140, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)', fontSize:13 }}>No data yet</div>
            : <div style={{ display:'flex', gap:16, alignItems:'center' }}>
                <ResponsiveContainer width="55%" height={140}>
                  <BarChart data={triggerDist} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false}/>
                    <XAxis type="number" tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false} allowDecimals={false}/>
                    <YAxis type="category" dataKey="name" tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false} width={60}/>
                    <Tooltip content={<CustomTooltip/>}/>
                    <Bar dataKey="value" name="Count" radius={[0,4,4,0]}>{triggerDist.map((e,i)=><Cell key={i} fill={e.color}/>)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div style={{ flex:1, display:'flex', flexDirection:'column', gap:12 }}>
                  {triggerDist.map(t=>(
                    <div key={t.name} style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:12, height:12, borderRadius:4, background:t.color }}/>
                      <span style={{ fontSize:13, flex:1, color:'var(--text-secondary)' }}>{t.name}</span>
                      <span style={{ fontFamily:'Bebas Neue', fontSize:22, color:t.color }}>{t.value}</span>
                      <span style={{ fontSize:11, color:'var(--text-muted)' }}>{kpis.totalAlerts>0?`${((t.value/kpis.totalAlerts)*100).toFixed(0)}%`:''}</span>
                    </div>
                  ))}
                </div>
              </div>
          }
        </ChartCard>
      </div>
    </div>
  );
}