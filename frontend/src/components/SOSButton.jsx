import React, { useState, useRef, useCallback } from 'react';
import api from '../services/api';

// Hold for 2 seconds to trigger — prevents accidental taps
const HOLD_MS = 2000;

export default function SOSButton({ onAlertTriggered }) {
  const [phase, setPhase]     = useState('idle');   // idle | holding | sending | active | error
  const [progress, setProgress] = useState(0);       // 0–100 fill during hold
  const [message, setMessage] = useState('');

  const holdTimer  = useRef(null);
  const progTimer  = useRef(null);
  const startTime  = useRef(null);

  // ── Get GPS location ─────────────────────────────────────────
  const getLocation = () =>
    new Promise((res, rej) =>
      navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000, enableHighAccuracy: true })
    );

  // ── Hold start ───────────────────────────────────────────────
  const onHoldStart = useCallback(() => {
    if (phase === 'active' || phase === 'sending') return;
    setPhase('holding');
    setProgress(0);
    startTime.current = Date.now();

    // Animate progress bar
    progTimer.current = setInterval(() => {
      const elapsed = Date.now() - startTime.current;
      setProgress(Math.min((elapsed / HOLD_MS) * 100, 100));
    }, 30);

    // Trigger after HOLD_MS
    holdTimer.current = setTimeout(async () => {
      clearInterval(progTimer.current);
      setProgress(100);
      setPhase('sending');
      setMessage('Getting your location…');

      try {
        // 1. Get coords
        let latitude = 13.0827, longitude = 80.2707; // Chennai fallback
        try {
          const pos = await getLocation();
          latitude  = pos.coords.latitude;
          longitude = pos.coords.longitude;
        } catch (_) {
          setMessage('Using approximate location…');
        }

        setMessage('Sending SOS alert…');

        // 2. Trigger SOS
        const res = await api.post('/sos/trigger', {
          latitude, longitude, triggerMethod: 'button',
        });

        setPhase('active');
        setMessage(`✅ Alert sent! ${res.data.sms?.length || 0} contacts notified.`);
        onAlertTriggered?.(res.data.data);

        // Reset after 6s
        setTimeout(() => { setPhase('idle'); setMessage(''); setProgress(0); }, 6000);

      } catch (err) {
        setPhase('error');
        setMessage(err.message || 'Failed to send alert');
        setTimeout(() => { setPhase('idle'); setMessage(''); setProgress(0); }, 4000);
      }
    }, HOLD_MS);
  }, [phase, onAlertTriggered]);

  // ── Hold cancel (released early) ────────────────────────────
  const onHoldEnd = useCallback(() => {
    if (phase !== 'holding') return;
    clearTimeout(holdTimer.current);
    clearInterval(progTimer.current);
    setPhase('idle');
    setProgress(0);
  }, [phase]);

  // ── Derived display ──────────────────────────────────────────
  const btnLabel = {
    idle:    'SOS',
    holding: 'HOLD…',
    sending: '…',
    active:  '✓',
    error:   '!',
  }[phase];

  const ringColor = phase === 'active' ? '#22c55e' : 'var(--red-500)';
  const btnColor  = phase === 'active'
    ? 'linear-gradient(145deg, #22c55e, #15803d)'
    : phase === 'error'
    ? 'linear-gradient(145deg, #f97316, #c2410c)'
    : 'linear-gradient(145deg, var(--red-500), var(--red-700))';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>

      {/* ── Rings + Button ── */}
      <div className="sos-btn-wrapper">
        {/* Animated rings — only when idle or active */}
        {(phase === 'idle' || phase === 'active') && (
          <>
            <div className="sos-btn-ring" style={{ borderColor: `${ringColor}55` }} />
            <div className="sos-btn-ring" style={{ borderColor: `${ringColor}35`, animationDelay: '0.5s' }} />
            <div className="sos-btn-ring" style={{ borderColor: `${ringColor}20`, animationDelay: '1s' }} />
          </>
        )}

        {/* Progress ring during hold */}
        {phase === 'holding' && (
          <svg width="160" height="160" style={{ position: 'absolute' }} viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="72" fill="none" stroke="rgba(231,76,60,.15)" strokeWidth="6" />
            <circle cx="80" cy="80" r="72" fill="none" stroke="var(--red-400)" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 72}`}
              strokeDashoffset={`${2 * Math.PI * 72 * (1 - progress / 100)}`}
              transform="rotate(-90 80 80)"
              style={{ transition: 'stroke-dashoffset 0.03s linear' }}
            />
          </svg>
        )}

        {/* The button */}
        <button
          className={`sos-btn ${phase === 'sending' ? 'loading' : ''}`}
          style={{ background: btnColor, userSelect: 'none', WebkitUserSelect: 'none' }}
          onMouseDown={onHoldStart}
          onMouseUp={onHoldEnd}
          onMouseLeave={onHoldEnd}
          onTouchStart={e => { e.preventDefault(); onHoldStart(); }}
          onTouchEnd={e => { e.preventDefault(); onHoldEnd(); }}
          disabled={phase === 'sending'}
          aria-label="SOS Emergency Button"
        >
          {phase === 'sending'
            ? <div style={{ width: 28, height: 28, border: '3px solid rgba(255,255,255,.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            : <span>{btnLabel}</span>
          }
          {phase === 'idle' && <span className="sos-btn-label">hold 2s</span>}
        </button>
      </div>

      {/* ── Status message ── */}
      {message && (
        <div style={{
          background: phase === 'active' ? 'rgba(34,197,94,.15)' : phase === 'error' ? 'rgba(239,68,68,.15)' : 'rgba(255,255,255,.08)',
          border: `1px solid ${phase === 'active' ? 'rgba(34,197,94,.3)' : phase === 'error' ? 'rgba(239,68,68,.3)' : 'rgba(255,255,255,.15)'}`,
          color: phase === 'active' ? '#4ade80' : phase === 'error' ? '#f87171' : 'rgba(255,255,255,.8)',
          borderRadius: 'var(--radius-full)',
          padding: '0.5rem 1.25rem',
          fontSize: '0.8rem',
          fontWeight: 700,
          textAlign: 'center',
          maxWidth: 300,
          animation: 'fadeSlideUp 0.3s ease',
        }}>
          {message}
        </div>
      )}
    </div>
  );
}