import React, { useState, useEffect } from 'react';
import api from '../services/api';

const STATUS_META = {
  active:      { label: 'Active',       icon: '🚨', cls: 'badge-active',      bg: 'alert-item-icon active' },
  on_the_way:  { label: 'On The Way',   icon: '🚓', cls: 'badge-on_the_way',  bg: 'alert-item-icon on_the_way' },
  resolved:    { label: 'Resolved',     icon: '✅', cls: 'badge-resolved',    bg: 'alert-item-icon resolved' },
  false_alarm: { label: 'False Alarm',  icon: '🔕', cls: 'badge-false_alarm', bg: 'alert-item-icon resolved' },
};

const TRIGGER_ICONS = { button: '🔴', volume: '🔊', shake: '📳', manual: '✍️' };

const fmt = iso => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    + ' · ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

export default function AlertHistoryPage() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/sos/my-alerts')
      .then(r => setAlerts(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const displayed = filter === 'all' ? alerts : alerts.filter(a => a.status === filter);

  if (loading) return <div className="page-loader"><div className="spinner" /><p>Loading history…</p></div>;

  const counts = ['all', 'active', 'on_the_way', 'resolved', 'false_alarm']
    .reduce((acc, s) => ({ ...acc, [s]: s === 'all' ? alerts.length : alerts.filter(a => a.status === s).length }), {});

  return (
    <div className="content-wrapper page-enter">

      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1>Alert History</h1>
          <p>{alerts.length} total alerts — your safety record.</p>
        </div>
      </div>

      {/* ── Filter tabs ── */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {[
          { key: 'all', label: 'All' },
          { key: 'active', label: 'Active' },
          { key: 'on_the_way', label: 'On The Way' },
          { key: 'resolved', label: 'Resolved' },
          { key: 'false_alarm', label: 'False Alarm' },
        ].map(t => (
          <button key={t.key} onClick={() => setFilter(t.key)}
            className={`btn btn-sm ${filter === t.key ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: 'var(--radius-full)' }}>
            {t.label} {counts[t.key] > 0 && <span style={{ marginLeft: 4, opacity: 0.75 }}>({counts[t.key]})</span>}
          </button>
        ))}
      </div>

      {/* ── List ── */}
      {displayed.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <h3>No alerts {filter !== 'all' ? `with status "${filter}"` : 'yet'}</h3>
          <p>Your SOS history will appear here after you trigger an alert.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {displayed.map(a => {
            const meta = STATUS_META[a.status] || STATUS_META.resolved;
            const isOpen = expanded === a._id;
            return (
              <div key={a._id} className="alert-item" style={{ flexDirection: 'column', gap: 0, padding: 0, overflow: 'hidden' }}>

                {/* ── Row ── */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', cursor: 'pointer' }}
                  onClick={() => setExpanded(isOpen ? null : a._id)}>
                  <div className={meta.bg} style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                    {meta.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                      {TRIGGER_ICONS[a.triggerMethod] || '🔴'} SOS via {a.triggerMethod}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{fmt(a.createdAt)}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem', flexShrink: 0 }}>
                    <span className={`badge ${meta.cls}`}>{meta.label}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{isOpen ? '▲ less' : '▼ more'}</span>
                  </div>
                </div>

                {/* ── Expanded detail ── */}
                {isOpen && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '1rem 1.25rem', background: 'var(--gray-50)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {[
                      ['📍 Location', `${a.location?.latitude?.toFixed(5)}, ${a.location?.longitude?.toFixed(5)}`],
                      ['🗺️ Map', null],
                      ['👮 Authority', a.assignedAuthority?.name || 'Not assigned'],
                      ['🏁 Resolved at', a.resolvedAt ? fmt(a.resolvedAt) : 'Ongoing'],
                    ].map(([label, val]) =>
                      label === '🗺️ Map' ? (
                        <div key="map" style={{ fontSize: '0.8rem' }}>
                          <span style={{ fontWeight: 700 }}>🗺️ Map</span>
                          {' '}
                          <a href={`https://maps.google.com/?q=${a.location?.latitude},${a.location?.longitude}`}
                            target="_blank" rel="noreferrer"
                            style={{ color: 'var(--primary)', fontWeight: 700 }}>
                            Open in Google Maps →
                          </a>
                        </div>
                      ) : (
                        <div key={label} style={{ fontSize: '0.8rem' }}>
                          <span style={{ fontWeight: 700 }}>{label}:</span> {val}
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}