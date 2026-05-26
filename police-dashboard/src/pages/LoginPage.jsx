import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePoliceAuth } from '../context/PoliceAuthContext';
import { PoliceLogo } from '../App';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [showPass, setShowPass] = useState(false);
  const { login } = usePoliceAuth();
  const navigate  = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) { setError('Enter username and password'); return; }
    setLoading(true); setError('');
    const result = await login(username, password);
    setLoading(false);
    if (result.success) navigate('/nearby');
    else setError(result.message || 'Invalid credentials');
  };

  return (
    <div style={{
      height:'100vh', display:'flex',
      background:'var(--navy)', overflow:'hidden', position:'relative',
    }}>
      {/* Animated background grid */}
      <div style={{
        position:'absolute', inset:0, zIndex:0,
        backgroundImage:`linear-gradient(rgba(198,40,40,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(198,40,40,0.04) 1px,transparent 1px)`,
        backgroundSize:'40px 40px',
      }}/>

      {/* Glow blobs */}
      <div style={{ position:'absolute', top:'20%', left:'25%', width:400, height:400, background:'rgba(198,40,40,0.06)', borderRadius:'50%', filter:'blur(90px)', zIndex:0 }}/>
      <div style={{ position:'absolute', bottom:'15%', right:'20%', width:350, height:350, background:'rgba(21,101,192,0.07)', borderRadius:'50%', filter:'blur(90px)', zIndex:0 }}/>

      {/* ── Left branding panel ── */}
      <div style={{
        flex:1, display:'flex', flexDirection:'column',
        justifyContent:'center', alignItems:'center',
        padding:'60px', position:'relative', zIndex:1,
        borderRight:'1px solid var(--border)',
      }}>
        {/* Pulse rings */}
        {[320,230,150].map((s,i) => (
          <div key={i} style={{
            position:'absolute', top:'50%', left:'50%',
            width:s, height:s, borderRadius:'50%',
            border:`1px solid rgba(198,40,40,${0.07+i*0.06})`,
            transform:'translate(-50%,-50%)',
            animation:`pulse-ring ${2.2+i*0.5}s ease-out infinite`,
            animationDelay:`${i*0.3}s`,
          }}/>
        ))}

        {/* Big logo */}
        <PoliceLogo size="lg" />

        {/* Red–Blue stat strip */}
        <div style={{ display:'flex', gap:44, marginTop:52 }}>
          {[['24/7','Response'],['<2min','Dispatch'],['100%','Coverage']].map(([v,l]) => (
            <div key={l} style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'Teko,sans-serif', fontSize:34, color:'var(--red-light)', letterSpacing:'0.06em', lineHeight:1 }}>{v}</div>
              <div style={{ fontSize:10, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.14em', fontWeight:700, marginTop:4 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Red → Blue gradient bar */}
        <div style={{ width:240, height:3, marginTop:40, borderRadius:2, background:'linear-gradient(90deg,var(--red),var(--blue))' }}/>

        <p style={{ fontSize:13, color:'var(--text-muted)', marginTop:20, textAlign:'center', maxWidth:300, lineHeight:1.7 }}>
          Authorised police department access only.<br/>All activity is logged and monitored.
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div style={{
        width:460, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'48px', position:'relative', zIndex:1,
        background:'var(--surface)',
        boxShadow:'-20px 0 60px rgba(0,0,0,0.5)',
      }}>
        <div style={{ width:'100%', maxWidth:360, animation:'slide-up 0.4s ease' }}>

          {/* Siren indicator */}
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:28 }}>
            <div className="siren-dot"/>
            <span style={{ fontSize:10, fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--text-muted)' }}>
              Secure Police Portal
            </span>
          </div>

          <h2 style={{ fontFamily:'Teko,sans-serif', fontSize:44, margin:'0 0 4px', color:'var(--text-primary)', letterSpacing:'0.04em', lineHeight:1 }}>
            Department<br/>
            <span style={{ color:'var(--red-bright)' }}>Login</span>
          </h2>
          <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:36 }}>
            Enter your department credentials to access the SilentSOS response system
          </p>

          <form onSubmit={handleLogin}>
            {/* Username */}
            <div style={{ marginBottom:18 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:700, color:'var(--text-muted)', marginBottom:7, textTransform:'uppercase', letterSpacing:'0.1em' }}>
                Department ID
              </label>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' }}>👮</span>
                <input
                  className="input"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="police"
                  autoComplete="username"
                  style={{ paddingLeft:40 }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom:30 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:700, color:'var(--text-muted)', marginBottom:7, textTransform:'uppercase', letterSpacing:'0.1em' }}>
                Password
              </label>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' }}>🔒</span>
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{ paddingLeft:40, paddingRight:44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', fontSize:14, padding:4 }}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                background:'var(--red-muted)', border:'1px solid rgba(198,40,40,0.3)',
                borderRadius:8, padding:'10px 14px', marginBottom:18,
                color:'var(--red-light)', fontSize:13,
                display:'flex', alignItems:'center', gap:8,
              }}>
                ⚠ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width:'100%', justifyContent:'center', height:52, fontSize:16, letterSpacing:'0.08em' }}
            >
              {loading ? (
                <span style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.8s linear infinite', display:'inline-block' }}/>
                  Authenticating…
                </span>
              ) : '🚔 Access Response System'}
            </button>
          </form>

          {/* Credentials hint */}
          <div style={{
            marginTop:28, padding:16,
            background:'var(--surface-2)', borderRadius:12,
            border:'1px solid var(--border)',
            fontSize:12, color:'var(--text-muted)',
          }}>
            <div style={{ fontWeight:700, color:'var(--text-secondary)', marginBottom:6, fontFamily:'Teko,sans-serif', fontSize:16, letterSpacing:'0.04em' }}>
              Department Credentials
            </div>
            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              <span>ID:</span>
              <code style={{ fontFamily:'JetBrains Mono', color:'var(--red-light)', background:'var(--surface-3)', padding:'2px 8px', borderRadius:5 }}>police</code>
              <span style={{ marginLeft:8 }}>Password:</span>
              <code style={{ fontFamily:'JetBrains Mono', color:'var(--blue-light)', background:'var(--surface-3)', padding:'2px 8px', borderRadius:5 }}>police123</code>
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}