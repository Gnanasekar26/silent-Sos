import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  { icon: '🆘', title: 'One-Tap SOS', desc: 'Trigger an emergency alert instantly with a single tap.' },
  { icon: '📍', title: 'Live Location', desc: 'Share real-time GPS location with contacts & authorities.' },
  { icon: '📲', title: 'Auto SMS + Call', desc: 'Contacts get an SMS and voice call the moment you trigger.' },
  { icon: '👮', title: 'Police Dashboard', desc: 'Nearby authorities see your alert and track you live.' },
  { icon: '📋', title: 'Case Reports', desc: 'PDF reports auto-generated for every resolved case.' },
  { icon: '🔒', title: 'Always Private', desc: 'Your data is encrypted and only shared on alert.' },
];

const steps = [
  { n: '01', title: 'Register', desc: 'Sign up and add your emergency contacts.' },
  { n: '02', title: 'Press SOS', desc: 'One tap sends alerts to everyone instantly.' },
  { n: '03', title: 'Get Help', desc: 'Contacts and police track you in real time.' },
];

export default function LandingPage() {
  return (
    <div style={{ background: 'var(--gray-900)', color: 'white', minHeight: '100vh' }}>

      {/* ── Navbar ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 2rem', height: 60,
        background: 'rgba(17,24,39,.85)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,.06)',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', letterSpacing: '0.08em', color: 'var(--red-400)' }}>
          SILENT<span style={{ color: 'white' }}>SOS</span>
        </span>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/login" className="btn btn-ghost" style={{ color: 'rgba(255,255,255,.7)', fontSize: '0.85rem' }}>Login</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="landing-hero">
        <div className="hero-content">
          <div className="hero-eyebrow">Emergency Alert System</div>
          <h1 className="hero-title display">
            SILENT<br /><span className="accent">SOS</span>
          </h1>
          <p className="hero-subtitle">
            One tap. Instant alerts. Real-time tracking.<br />
            Because every second counts.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">🚨 Get Protected Free</Link>
            <Link to="/login" className="btn btn-outline btn-lg">Sign In</Link>
          </div>
        </div>
        <div className="hero-scroll-hint">↓ scroll</div>
      </section>

      {/* ── Features ── */}
      <section style={{ background: 'var(--white)', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 960, margin: '0 auto', textAlign: 'center' }}>
          <p className="section-label">Why SilentSOS</p>
          <h2 className="section-title" style={{ color: 'var(--gray-900)' }}>Everything you need in a crisis</h2>
          <div className="features-grid" style={{ marginTop: '3rem' }}>
            {features.map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-card-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ background: 'var(--gray-900)', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
          <p className="section-label" style={{ color: 'var(--red-400)' }}>How it works</p>
          <h2 className="section-title">3 steps to safety</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginTop: '3rem' }}>
            {steps.map(s => (
              <div key={s.n} style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: '3.5rem',
                  color: 'var(--red-500)', lineHeight: 1, marginBottom: '1rem',
                }}>{s.n}</div>
                <h3 style={{ fontWeight: 800, marginBottom: '0.5rem' }}>{s.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,.5)', lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{
        background: 'linear-gradient(135deg, var(--red-800), var(--red-600))',
        padding: '4rem 1.5rem', textAlign: 'center',
      }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.75rem' }}>
          Ready to stay safe?
        </h2>
        <p style={{ color: 'rgba(255,255,255,.75)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Join thousands protected by SilentSOS.
        </p>
        <Link to="/register" className="btn btn-xl" style={{ background: 'white', color: 'var(--red-700)', fontWeight: 900 }}>
          🚨 Activate Protection
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        background: 'var(--gray-900)', borderTop: '1px solid rgba(255,255,255,.06)',
        padding: '1.5rem', textAlign: 'center',
        color: 'rgba(255,255,255,.3)', fontSize: '0.8rem', fontWeight: 600,
      }}>
        © 2024 SilentSOS — Built for safety. Built with care.
      </footer>
    </div>
  );
}