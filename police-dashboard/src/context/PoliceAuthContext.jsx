import React, { createContext, useContext, useState, useEffect } from 'react';

const PoliceAuthContext = createContext(null);
export const usePoliceAuth = () => useContext(PoliceAuthContext);

// ── Fixed police department credentials ──────────────────────────────────────
const POLICE_ID       = 'police';
const POLICE_PASS     = 'police123';
const POLICE_TOKEN    = 'police_dept_token_silentsos_2024';
const POLICE_OFFICER  = {
  name:   'Police Department',
  role:   'Police Officer',
  phone:  'Control Room',
  avatar: '👮',
};

export function PoliceAuthProvider({ children }) {
  const [officer,         setOfficer]         = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading,         setLoading]         = useState(true);

  // Restore session on page reload
  useEffect(() => {
    try {
      const token = localStorage.getItem('policeToken');
      const raw   = localStorage.getItem('policeData');
      if (token && raw) {
        setOfficer(JSON.parse(raw));
        setIsAuthenticated(true);
      }
    } catch {}
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    // Fixed department login — no backend needed
    if (username === POLICE_ID && password === POLICE_PASS) {
      localStorage.setItem('policeToken', POLICE_TOKEN);
      localStorage.setItem('policeData',  JSON.stringify(POLICE_OFFICER));
      setOfficer(POLICE_OFFICER);
      setIsAuthenticated(true);
      return { success: true };
    }
    return { success: false, message: 'Invalid credentials. Use police / police123' };
  };

  const logout = () => {
    localStorage.removeItem('policeToken');
    localStorage.removeItem('policeData');
    setOfficer(null);
    setIsAuthenticated(false);
  };

  if (loading) return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', height:'100vh', background:'#0D0A14', gap:16,
    }}>
      {[1,0.6,0.3].map((op,i) => (
        <div key={i} style={{
          position:'absolute', width:80+i*60, height:80+i*60,
          borderRadius:'50%',
          border:`1px solid rgba(198,40,40,${op*0.35})`,
          animation:`pulse-ring ${1.4+i*0.4}s ease-out infinite`,
        }}/>
      ))}
      <div style={{ width:64, height:64, background:'linear-gradient(135deg,#C62828,#1565C0)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, zIndex:2, boxShadow:'0 0 32px rgba(198,40,40,0.4)' }}>🚔</div>
      <div style={{ fontFamily:'Teko,sans-serif', fontSize:26, color:'#EF5350', letterSpacing:'0.1em', zIndex:2 }}>
        SILENT<span style={{ color:'#42A5F5' }}>SOS</span>
      </div>
      <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)', letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:'Rajdhani,sans-serif', zIndex:2 }}>
        Police Response System
      </div>
    </div>
  );

  return (
    <PoliceAuthContext.Provider value={{ officer, isAuthenticated, login, logout }}>
      {children}
    </PoliceAuthContext.Provider>
  );
}