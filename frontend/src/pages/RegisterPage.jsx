import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const genders = ['Male', 'Female', 'Other'];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', phone: '', password: '', age: '', gender: '', address: '',
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Try again.');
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
            <span>Join the safety network</span>
          </div>
          <p className="auth-tagline">
            Register in under a minute.<br />
            Add contacts. You're protected.
          </p>
          <div className="auth-features">
            {['Free forever', 'Up to 5 emergency contacts', 'Works anywhere in India', 'No ads, no spam'].map(f => (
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
          <h1 className="auth-form-title">Create account</h1>
          <p className="auth-form-subtitle">Fill in your details to get started</p>

          {error && <div className="alert alert-error mb-4">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={submit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input name="name" className="form-input" placeholder="Your name"
                  value={form.name} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input name="phone" type="tel" className="form-input" placeholder="10-digit number"
                  value={form.phone} onChange={handle} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper has-right">
                <input name="password" type={show ? 'text' : 'password'}
                  className="form-input" placeholder="Min 6 characters"
                  value={form.password} onChange={handle} required />
                <span className="input-icon-right" onClick={() => setShow(p => !p)}>
                  {show ? '🙈' : '👁️'}
                </span>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Age</label>
                <input name="age" type="number" className="form-input" placeholder="Age"
                  min="10" max="100" value={form.age} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select name="gender" className="form-select" value={form.gender} onChange={handle}>
                  <option value="">Select</option>
                  {genders.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Address <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span></label>
              <input name="address" className="form-input" placeholder="Your address"
                value={form.address} onChange={handle} />
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? <><div className="spinner" />Creating account…</> : '🚀 Create Account'}
            </button>
          </form>

          <p className="auth-footer-text">
            Already registered? <Link to="/login">Login here</Link>
          </p>
          <p className="auth-footer-text" style={{ marginTop: '0.5rem' }}>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}