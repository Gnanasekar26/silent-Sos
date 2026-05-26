import React, { createContext, useContext, useState, useEffect } from 'react';

const AdminAuthContext = createContext(null);
export const useAdminAuth = () => useContext(AdminAuthContext);

// ── Demo admin credentials ──────────────────────────────────────────────────
const DEMO_USER     = 'admin';
const DEMO_PASS     = 'admin123';
const DEMO_TOKEN    = 'demo_admin_token_silentsos_2024';
const DEMO_ADMIN    = { name:'Admin', username:'admin', role:'Super Admin', avatar:'A' };

export function AdminAuthProvider({ children }) {
  const [admin,           setAdmin]           = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading,         setLoading]         = useState(true);

  // Restore session on page reload
  useEffect(() => {
    try {
      const token = localStorage.getItem('adminToken');
      const raw   = localStorage.getItem('adminData');
      if (token && raw) {
        setAdmin(JSON.parse(raw));
        setIsAuthenticated(true);
      }
    } catch {}
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    // ── Demo login (no backend needed) ──────────────────────────────────────
    if (username === DEMO_USER && password === DEMO_PASS) {
      localStorage.setItem('adminToken', DEMO_TOKEN);
      localStorage.setItem('adminData',  JSON.stringify(DEMO_ADMIN));
      setAdmin(DEMO_ADMIN);
      setIsAuthenticated(true);
      return { success: true };
    }
    return { success: false, message: 'Invalid credentials. Use admin / admin123' };
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    setAdmin(null);
    setIsAuthenticated(false);
  };

  if (loading) return (
    <div style={{
      display:'flex', alignItems:'center', justifyContent:'center',
      height:'100vh', background:'#110808',
      fontFamily:'Bebas Neue,sans-serif', fontSize:32,
      color:'#C62828', letterSpacing:'0.1em',
    }}>
      SILENTSOS
    </div>
  );

  return (
    <AdminAuthContext.Provider value={{ admin, isAuthenticated, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}