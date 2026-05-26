import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) { setError('Enter username and password'); return; }
    setLoading(true); setError('');
    const result = await login(username, password);
    setLoading(false);
    if (result.success) navigate('/dashboard');
    else setError(result.message || 'Invalid credentials');
  };

  return (
    <div style={{ height:'100vh', display:'flex', background:'var(--grey-900)', overflow:'hidden' }}>
      {/* Left branding */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px', position:'relative', overflow:'hidden', background:'linear-gradient(135deg, #1A0A0A 0%, var(--red-deep) 50%, #1A0A0A 100%)' }}>
        {[280,200,130].map((s,i) => (
          <div key={i} style={{ position:'absolute', top:'50%', left:'50%', width:s, height:s, borderRadius:'50%', border:`1px solid rgba(198,40,40,${0.12+i*0.08})`, transform:'translate(-50%,-50%)', animation:`pulse-ring ${2+i*0.6}s ease-out infinite` }}/>
        ))}
        <div style={{ width:80, height:80, background:'var(--red)', borderRadius:20, display:'flex', alignItems:'center', justifyContent:'center', fontSize:36, marginBottom:32, boxShadow:'0 0 40px rgba(198,40,40,0.5)', position:'relative', zIndex:2 }}>🆘</div>
        <h1 style={{ fontFamily:'Bebas Neue', fontSize:64, color:'white', lineHeight:0.9, marginBottom:16, position:'relative', zIndex:2 }}>SILENT<br/><span style={{ color:'var(--red-light)' }}>SOS</span></h1>
        <p style={{ fontSize:15, color:'var(--grey-400)', maxWidth:280, lineHeight:1.7, position:'relative', zIndex:2 }}>Emergency Alert Management System — Admin Control Centre</p>
        <div style={{ display:'flex', gap:32, marginTop:48, position:'relative', zIndex:2 }}>
          {[['24/7','Monitoring'],['100%','Uptime'],['<3s','Response']].map(([v,l]) => (
            <div key={l}><div style={{ fontFamily:'Bebas Neue', fontSize:28, color:'var(--red-light)' }}>{v}</div><div style={{ fontSize:11, color:'var(--grey-500)', textTransform:'uppercase', letterSpacing:'0.08em' }}>{l}</div></div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div style={{ width:440, display:'flex', alignItems:'center', justifyContent:'center', padding:'40px', background:'white', boxShadow:'-20px 0 60px rgba(0,0,0,0.2)' }}>
        <div style={{ width:'100%', maxWidth:340, animation:'slide-up 0.5s ease' }}>
          <div style={{ marginBottom:40 }}>
            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--red)', marginBottom:8 }}>Admin Access</div>
            <h2 style={{ fontSize:36, margin:0 }}>Sign In</h2>
            <p style={{ fontSize:13, color:'var(--text-muted)', marginTop:8 }}>Enter your credentials to access the dashboard</p>
          </div>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom:18 }}>
              <label style={{ display:'block', fontSize:12, fontWeight:700, color:'var(--text-secondary)', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.04em' }}>Username</label>
              <input className="input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="admin" />
            </div>
            <div style={{ marginBottom:28 }}>
              <label style={{ display:'block', fontSize:12, fontWeight:700, color:'var(--text-secondary)', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.04em' }}>Password</label>
              <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {error && <div style={{ background:'var(--red-muted)', border:'1px solid rgba(198,40,40,0.25)', borderRadius:8, padding:'10px 14px', marginBottom:18, color:'var(--red)', fontSize:13 }}>⚠ {error}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', justifyContent:'center', height:48, fontSize:15 }}>
              {loading ? 'Authenticating...' : 'Sign In →'}
            </button>
          </form>
          <div style={{ marginTop:32, padding:'14px', background:'var(--grey-100)', borderRadius:10, fontSize:12, color:'var(--text-muted)', textAlign:'center' }}>
            Demo: <span style={{ fontFamily:'JetBrains Mono', color:'var(--text-secondary)' }}>admin / admin123</span>
          </div>
        </div>
      </div>
    </div>
  );
}