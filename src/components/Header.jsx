import { useState, useEffect } from 'react'

const NAV_ITEMS = [
  { id: 'overview',   label: 'Overview' },
  { id: 'quarterly',  label: 'Quarterly' },
  { id: 'projects',   label: 'Projects' },
  { id: 'todos',      label: 'To-Do' },
  { id: 'habits',     label: 'Habits' },
  { id: 'finance',    label: 'Finance' },
  { id: 'health',     label: 'Health' },
  { id: 'travel',     label: 'Travel' },
  { id: 'reflect',    label: 'Reflect' },
]

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function Header({ activeSection, onNav }) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const h = String(now.getHours()).padStart(2, '0')
  const m = String(now.getMinutes()).padStart(2, '0')
  const s = String(now.getSeconds()).padStart(2, '0')
  const dayName  = DAYS[now.getDay()]
  const dayNum   = now.getDate()
  const month    = MONTHS[now.getMonth()]
  const year     = now.getFullYear()

  // Day of year progress
  const start = new Date(year, 0, 1)
  const end   = new Date(year + 1, 0, 1)
  const yearProgress = Math.round(((now - start) / (end - start)) * 100)

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(8,6,4,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(200,145,58,0.1)',
    }}>
      {/* Year progress bar */}
      <div style={{ height: '2px', background: 'rgba(200,145,58,0.06)' }}>
        <div style={{
          height: '100%',
          width: `${yearProgress}%`,
          background: 'linear-gradient(90deg, var(--amber-dim), var(--amber))',
          transition: 'width 1s',
        }} />
      </div>

      <div style={{ padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '56px' }}>
        {/* Logo / brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
            <span className="font-serif" style={{ fontSize: '18px', color: 'var(--amber)', letterSpacing: '0.05em' }}>
              Year Roadmap
            </span>
            <span className="section-label" style={{ marginTop: '2px' }}>
              {year} · {yearProgress}% complete
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              style={{
                background: activeSection === item.id ? 'rgba(200,145,58,0.1)' : 'transparent',
                border: activeSection === item.id ? '1px solid rgba(200,145,58,0.3)' : '1px solid transparent',
                color: activeSection === item.id ? 'var(--amber)' : 'var(--muted)',
                padding: '4px 12px',
                fontSize: '11px',
                letterSpacing: '0.08em',
                fontFamily: 'Space Grotesk, sans-serif',
                borderRadius: '1px',
                transition: 'all 0.2s',
                cursor: 'pointer',
              }}
              onMouseEnter={e => {
                if (activeSection !== item.id) {
                  e.currentTarget.style.color = 'var(--warm-white)'
                  e.currentTarget.style.borderColor = 'rgba(200,145,58,0.15)'
                }
              }}
              onMouseLeave={e => {
                if (activeSection !== item.id) {
                  e.currentTarget.style.color = 'var(--muted)'
                  e.currentTarget.style.borderColor = 'transparent'
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Clock */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div className="font-mono" style={{ fontSize: '16px', color: 'var(--warm-white)', letterSpacing: '0.05em' }}>
              {h}<span style={{ color: 'var(--amber)', animation: 'pulse 1s step-end infinite' }}>:</span>{m}
              <span style={{ fontSize: '11px', color: 'var(--muted)', marginLeft: '2px' }}>{s}</span>
            </div>
            <div className="section-label" style={{ textAlign: 'right' }}>
              {dayName}, {month} {dayNum}
            </div>
          </div>
          <div className="pulse-dot" />
        </div>
      </div>
    </header>
  )
}
