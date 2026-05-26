import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import SOSButton from '../components/SOSButton';
import api from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, active: 0, contacts: 0 });
  const [activeAlert, setActiveAlert] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [alertsRes, contactsRes] = await Promise.all([
          api.get('/sos/my-alerts'),
          api.get('/contacts/my-contacts'),
        ]);
        const alerts = alertsRes.data.data || [];
        const active = alerts.find(a => a.status === 'active' || a.status === 'on_the_way');
        setStats({
          total: alerts.length,
          active: alerts.filter(a => a.status === 'active').length,
          contacts: contactsRes.data.count || 0,
        });
        setActiveAlert(active || null);
      } catch (_) {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'User';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const statusCards = [
    { icon: '🚨', label: 'Total Alerts', value: stats.total, cls: 'red' },
    { icon: '✅', label: 'Contacts Added', value: stats.contacts, cls: 'green' },
    { icon: '🛡️', label: 'Status', value: 'Protected', cls: 'blue' },
  ];

  if (loading) return (
    <div className="page-loader">
      <div className="spinner" />
      <p>Loading dashboard…</p>
    </div>
  );

  return (
    <div className="dashboard-page page-enter">

      {/* ── Greeting ── */}
      <div className="dashboard-greeting">
        <h1>{greeting}, <span>{firstName}</span> 👋</h1>
        <p>Your emergency protection is active and ready.</p>
      </div>

      {/* ── Active alert banner ── */}
      {activeAlert && (
        <div className="alert alert-error mb-6" style={{ borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem' }}>
          <div>
            <strong style={{ display: 'block', fontSize: '0.95rem' }}>🚨 Active SOS Alert</strong>
            <span style={{ fontSize: '0.83rem' }}>
              Status: <strong>{activeAlert.status.replace('_', ' ').toUpperCase()}</strong>
              &nbsp;· Triggered {new Date(activeAlert.createdAt).toLocaleTimeString()}
            </span>
          </div>
        </div>
      )}

      {/* ── Stats ── */}
      <div className="status-cards">
        {statusCards.map(c => (
          <div key={c.label} className="status-card">
            <div className={`status-card-icon ${c.cls}`}>{c.icon}</div>
            <div className="status-card-info">
              <h3>{c.value}</h3>
              <p>{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── SOS Section ── */}
      <div className="sos-section">
        <h2 className="sos-section-title display">EMERGENCY SOS</h2>
        <p className="sos-section-sub">
          Hold the button for 2 seconds to send an alert to all your emergency contacts.
        </p>
        <SOSButton onAlertTriggered={alert => setActiveAlert(alert)} />
        <p style={{ color: 'rgba(255,255,255,.35)', fontSize: '0.75rem', fontWeight: 600, marginTop: '1.5rem', letterSpacing: '0.08em' }}>
          {stats.contacts === 0
            ? '⚠️  No contacts added yet — add contacts for SOS to work'
            : `Will alert ${stats.contacts} contact${stats.contacts > 1 ? 's' : ''}`}
        </p>
      </div>

      {/* ── Quick links ── */}
      <div className="grid-2" style={{ gap: '1rem' }}>
        {[
          { emoji: '👥', title: 'Emergency Contacts', desc: `${stats.contacts}/5 added`, href: '/contacts', cta: stats.contacts === 0 ? 'Add Now' : 'Manage' },
          { emoji: '📋', title: 'Alert History', desc: `${stats.total} past alerts`, href: '/history', cta: 'View All' },
        ].map(q => (
          <a key={q.title} href={q.href} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
            >
              <div style={{ fontSize: '2rem' }}>{q.emoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{q.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{q.desc}</div>
              </div>
              <span className="btn btn-outline btn-sm">{q.cta} →</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}