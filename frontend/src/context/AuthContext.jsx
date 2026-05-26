import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true); // checking stored token on mount

  // ── On app load: restore session from localStorage ──────────
  useEffect(() => {
    const token = localStorage.getItem('sos_token');
    const stored = localStorage.getItem('sos_user');
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (_) {
        localStorage.clear();
      }
    }
    setLoading(false);
  }, []);

  // ── Login ────────────────────────────────────────────────────
  const login = async (phone, password) => {
    const res = await api.post('/auth/login', { phone, password });
    const { token, ...userData } = res.data.data;
    localStorage.setItem('sos_token', token);
    localStorage.setItem('sos_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  // ── Register ─────────────────────────────────────────────────
  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    const { token, ...userData } = res.data.data;
    localStorage.setItem('sos_token', token);
    localStorage.setItem('sos_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  // ── Logout ───────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('sos_token');
    localStorage.removeItem('sos_user');
    setUser(null);
  };

  // ── Refresh user profile from server ─────────────────────────
  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      const updated = res.data.data;
      localStorage.setItem('sos_user', JSON.stringify(updated));
      setUser(updated);
    } catch (_) {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// ── Hook ─────────────────────────────────────────────────────
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};