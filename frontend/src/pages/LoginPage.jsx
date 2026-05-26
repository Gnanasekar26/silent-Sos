import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ phone: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.phone, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* ── Left panel ── */}
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo display">
            SILENT<span style={{ color: 'rgba(255,255,255,.65)' }}>SOS</span>
            <span>Emergency Alert System</span>
          </div>
          <p className="auth-tagline">
            Your safety network is one tap away.<br />
            Login to stay protected.
          </p>
          <div className="auth-features">
            {['Instant SOS alert', 'Live GPS tracking', 'Auto SMS + voice call', 'Police dashboard'].map(f => (
              <div key={f} className="auth-feature-item">
                <div className="icon">✓</div> {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="auth-right">
        <div className="auth-form-container">
          <h1 className="auth-form-title">Welcome back 👋</h1>
          <p className="auth-form-subtitle">Login with your registered phone number</p>

          {error && <div className="alert alert-error mb-4">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-wrapper">
                <span className="input-icon">📱</span>
                <input
                  name="phone" type="tel" placeholder="10-digit mobile number"
                  className="form-input" value={form.phone} onChange={handle} required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper has-right">
                <span className="input-icon">🔒</span>
                <input
                  name="password" type={show ? 'text' : 'password'}
                  placeholder="Your password"
                  className="form-input" value={form.password} onChange={handle} required
                />
                <span className="input-icon-right" onClick={() => setShow(p => !p)}>
                  {show ? '🙈' : '👁️'}
                </span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? <><div className="spinner" />Logging in…</> : '🚨 Login'}
            </button>
          </form>

          <p className="auth-footer-text">
            Don't have an account? <Link to="/register">Register here</Link>
          </p>
          <p className="auth-footer-text" style={{ marginTop: '0.5rem' }}>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}