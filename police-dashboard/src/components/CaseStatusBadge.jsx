import React from 'react';

/**
 * CaseStatusBadge — displays SOS case status with icon, color & optional pulse
 *
 * Props:
 *   status   string  — 'active' | 'on_the_way' | 'resolved' | 'false_alarm'
 *   size     string  — 'sm' | 'md' | 'lg'  (default: 'md')
 *   showIcon bool    — show emoji icon (default: true)
 *   pulse    bool    — override pulse animation (default: auto based on status)
 *   style    object  — additional styles
 */

const STATUS_CONFIG = {
  active: {
    label:    'Active',
    icon:     '🚨',
    color:    '#EF5350',
    bg:       'rgba(198,40,40,0.12)',
    border:   'rgba(198,40,40,0.3)',
    dot:      '#C62828',
    pulse:    true,
    glowColor:'rgba(198,40,40,0.25)',
  },
  on_the_way: {
    label:    'On The Way',
    icon:     '🚔',
    color:    '#42A5F5',
    bg:       'rgba(21,101,192,0.12)',
    border:   'rgba(21,101,192,0.3)',
    dot:      '#1565C0',
    pulse:    false,
    glowColor:'rgba(21,101,192,0.2)',
  },
  resolved: {
    label:    'Resolved',
    icon:     '✅',
    color:    '#66BB6A',
    bg:       'rgba(46,125,50,0.12)',
    border:   'rgba(46,125,50,0.25)',
    dot:      '#2E7D32',
    pulse:    false,
    glowColor:'none',
  },
  false_alarm: {
    label:    'False Alarm',
    icon:     '✗',
    color:    '#6B5F8A',
    bg:       'rgba(255,255,255,0.05)',
    border:   'rgba(255,255,255,0.1)',
    dot:      '#6B5F8A',
    pulse:    false,
    glowColor:'none',
  },
};

const SIZE_CONFIG = {
  sm: { padding:'2px 8px',  fontSize:10, gap:4,  dotSize:5,  iconSize:10 },
  md: { padding:'4px 11px', fontSize:12, gap:5,  dotSize:6,  iconSize:12 },
  lg: { padding:'7px 16px', fontSize:14, gap:7,  dotSize:8,  iconSize:16 },
};

export default function CaseStatusBadge({
  status    = 'active',
  size      = 'md',
  showIcon  = true,
  pulse:    pulseProp,
  style:    extraStyle = {},
}) {
  const cfg  = STATUS_CONFIG[status] || STATUS_CONFIG.false_alarm;
  const sz   = SIZE_CONFIG[size]     || SIZE_CONFIG.md;
  const shouldPulse = pulseProp !== undefined ? pulseProp : cfg.pulse;

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: sz.gap,
      padding: sz.padding,
      borderRadius: 20,
      background: cfg.bg,
      color: cfg.color,
      border: `1px solid ${cfg.border}`,
      fontSize: sz.fontSize,
      fontWeight: 700,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      fontFamily: 'Rajdhani, sans-serif',
      whiteSpace: 'nowrap',
      boxShadow: cfg.glowColor !== 'none' ? `0 0 12px ${cfg.glowColor}` : 'none',
      ...extraStyle,
    }}>

      {/* Animated dot */}
      <span style={{
        width: sz.dotSize,
        height: sz.dotSize,
        minWidth: sz.dotSize,
        borderRadius: '50%',
        background: cfg.dot,
        display: 'inline-block',
        animation: shouldPulse ? 'blink 1s infinite' : 'none',
        flexShrink: 0,
      }}/>

      {/* Icon */}
      {showIcon && (
        <span style={{ fontSize: sz.iconSize, lineHeight: 1 }}>{cfg.icon}</span>
      )}

      {/* Label */}
      {cfg.label}
    </span>
  );
}

/**
 * CaseStatusPill — full-width pill with gradient background
 * Used in case detail headers
 */
export function CaseStatusPill({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.false_alarm;

  const gradients = {
    active:      'linear-gradient(90deg, rgba(198,40,40,0.2), rgba(198,40,40,0.05))',
    on_the_way:  'linear-gradient(90deg, rgba(21,101,192,0.2), rgba(21,101,192,0.05))',
    resolved:    'linear-gradient(90deg, rgba(46,125,50,0.2), rgba(46,125,50,0.05))',
    false_alarm: 'linear-gradient(90deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
  };

  return (
    <div style={{
      padding: '12px 18px',
      borderRadius: 10,
      background: gradients[status] || gradients.false_alarm,
      border: `1px solid ${cfg.border}`,
      display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <span style={{ fontSize: 24 }}>{cfg.icon}</span>
      <div>
        <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.12em', color:'var(--text-muted)', marginBottom:2 }}>Case Status</div>
        <div style={{ fontFamily:'Teko,sans-serif', fontSize:22, color:cfg.color, letterSpacing:'0.06em', lineHeight:1 }}>
          {cfg.label}
        </div>
      </div>
      {cfg.pulse && (
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6, fontSize:11, color:cfg.color, fontWeight:700 }}>
          <span style={{ width:7, height:7, background:cfg.dot, borderRadius:'50%', animation:'blink 1s infinite' }}/>
          LIVE
        </div>
      )}
    </div>
  );
}

/**
 * CaseProgressTracker — horizontal step tracker
 * Shows: SOS Triggered → Officer Dispatched → Case Resolved
 */
export function CaseProgressTracker({ status }) {
  const steps = [
    { key:'active',     label:'SOS Triggered',     icon:'🚨', color:'var(--red)'   },
    { key:'on_the_way', label:'Officer Dispatched', icon:'🚔', color:'var(--blue)'  },
    { key:'resolved',   label:'Case Resolved',      icon:'✅', color:'var(--green)' },
  ];

  const stepIndex = { active:0, on_the_way:1, resolved:2, false_alarm:-1 }[status] ?? -1;

  return (
    <div style={{ display:'flex', alignItems:'center' }}>
      {steps.map((step, i) => {
        const done   = i <= stepIndex;
        const active = i === stepIndex;
        return (
          <React.Fragment key={step.key}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5, minWidth:90 }}>
              <div style={{
                width: 34, height: 34,
                borderRadius: '50%',
                background: done ? step.color : 'var(--surface-3)',
                border: active ? `2.5px solid ${step.color}` : '2px solid transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 15,
                transition: 'all 0.3s',
                boxShadow: active ? `0 0 14px ${step.color}55` : 'none',
              }}>
                {done ? (active ? step.icon : '✓') : <span style={{ fontSize:12, color:'var(--text-muted)' }}>{i+1}</span>}
              </div>
              <div style={{
                fontSize: 9, fontWeight:700, letterSpacing:'0.08em',
                textTransform:'uppercase', textAlign:'center',
                color: done ? 'var(--text-secondary)' : 'var(--text-muted)',
                lineHeight: 1.3, maxWidth: 80,
              }}>
                {step.label}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                flex:1, height:2, margin:'0 4px', marginBottom:22,
                background: i < stepIndex
                  ? 'linear-gradient(90deg, var(--red), var(--blue))'
                  : 'var(--surface-3)',
                transition: 'background 0.4s',
                borderRadius: 2,
              }}/>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}