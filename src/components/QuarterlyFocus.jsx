import { useState } from 'react'

const QUARTER_COLORS = {
  q1: { accent: '#e8a94a', dim: '#7a5520', glow: 'rgba(232,169,74,0.08)' },
  q2: { accent: '#60a5fa', dim: '#1e3a5f', glow: 'rgba(96,165,250,0.08)' },
  q3: { accent: '#4ade80', dim: '#16532a', glow: 'rgba(74,222,128,0.08)' },
  q4: { accent: '#c084fc', dim: '#4a1d79', glow: 'rgba(192,132,252,0.08)' },
}

function QuarterCard({ quarter, isActive, onClick, onProgressChange }) {
  const colors = QUARTER_COLORS[quarter.id]
  const isCurrentQ = quarter.id === getCurrentQuarter()

  return (
    <div
      onClick={onClick}
      className="glass-card"
      style={{
        padding: '20px',
        cursor: 'pointer',
        flex: 1, minWidth: '220px',
        background: isActive ? colors.glow : 'var(--glass)',
        borderColor: isActive ? colors.accent + '55' : 'var(--border)',
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {isCurrentQ && (
        <div style={{
          position: 'absolute', top: '10px', right: '10px',
          display: 'flex', alignItems: 'center', gap: '5px',
        }}>
          <div className="pulse-dot" style={{ background: colors.accent, boxShadow: `0 0 5px ${colors.accent}` }} />
          <span className="section-label" style={{ color: colors.accent }}>Now</span>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div>
          <div className="section-label" style={{ color: colors.accent, marginBottom: '4px' }}>{quarter.months}</div>
          <div className="font-serif" style={{ fontSize: '28px', color: colors.accent, lineHeight: 1 }}>{quarter.label}</div>
        </div>
        <div className="font-mono" style={{ fontSize: '20px', color: colors.accent, opacity: 0.5 }}>
          {quarter.progress}%
        </div>
      </div>

      <div className="cin-divider" style={{ marginBottom: '12px' }} />

      <div style={{ marginBottom: '14px' }}>
        <div className="font-serif" style={{ fontSize: '16px', fontStyle: 'italic', color: 'var(--warm-white)', marginBottom: '10px', lineHeight: 1.3 }}>
          "{quarter.theme}"
        </div>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {quarter.priorities.map((p, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: 'var(--warm-white)', opacity: 0.75 }}>
              <span style={{ color: colors.accent, flexShrink: 0, marginTop: '1px' }}>◈</span>
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${quarter.progress}%`,
            background: `linear-gradient(90deg, ${colors.dim}, ${colors.accent})`,
          }}
        />
      </div>

      {isActive && (
        <div style={{ marginTop: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span className="section-label">Adjust progress</span>
            <span className="font-mono" style={{ fontSize: '10px', color: colors.accent }}>{quarter.progress}%</span>
          </div>
          <input
            type="range" min="0" max="100"
            value={quarter.progress}
            onChange={e => { e.stopPropagation(); onProgressChange(quarter.id, Number(e.target.value)) }}
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%', accentColor: colors.accent,
              background: 'transparent', border: 'none', padding: 0, cursor: 'pointer',
            }}
          />
        </div>
      )}
    </div>
  )
}

function getCurrentQuarter() {
  const m = new Date().getMonth()
  if (m < 3) return 'q1'
  if (m < 6) return 'q2'
  if (m < 9) return 'q3'
  return 'q4'
}

export default function QuarterlyFocus({ quarters, onProgressChange }) {
  const [activeQ, setActiveQ] = useState(getCurrentQuarter())

  const totalProgress = Math.round(quarters.reduce((s, q) => s + q.progress, 0) / quarters.length)

  return (
    <section style={{ position: 'relative' }}>
      <div className="layer-num">1</div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <div className="section-label" style={{ marginBottom: '6px' }}>Layer 01 — Quarterly Focus</div>
          <h2 className="font-serif" style={{ fontSize: '32px', fontWeight: 300, color: 'var(--warm-white)', lineHeight: 1.1 }}>
            Your Year,<br />
            <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>Quarter by Quarter</span>
          </h2>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="font-mono" style={{ fontSize: '36px', color: 'var(--amber)', lineHeight: 1 }}>{totalProgress}%</div>
          <div className="section-label">Year Complete</div>
        </div>
      </div>

      {/* Annual progress */}
      <div style={{ marginBottom: '24px' }}>
        <div className="progress-track" style={{ height: '3px' }}>
          <div className="progress-fill progress-amber" style={{ width: `${totalProgress}%` }} />
        </div>
      </div>

      {/* Quarter cards */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {quarters.map(q => (
          <QuarterCard
            key={q.id}
            quarter={q}
            isActive={activeQ === q.id}
            onClick={() => setActiveQ(activeQ === q.id ? null : q.id)}
            onProgressChange={onProgressChange}
          />
        ))}
      </div>
    </section>
  )
}
