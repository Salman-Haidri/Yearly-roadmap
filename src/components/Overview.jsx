import WeatherWidget from './WeatherWidget'

const YEAR = new Date().getFullYear()

function getCurrentQuarter() {
  const m = new Date().getMonth()
  if (m < 3) return 'Q1'
  if (m < 6) return 'Q2'
  if (m < 9) return 'Q3'
  return 'Q4'
}

function YearProgressRing({ pct }) {
  const r = 40
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <svg width="100" height="100" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(200,145,58,0.08)" strokeWidth="3" />
      <circle
        cx="50" cy="50" r={r}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="3"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 50 50)"
        style={{ transition: 'stroke-dasharray 1s cubic-bezier(0.16,1,0.3,1)' }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--amber-dim)" />
          <stop offset="100%" stopColor="var(--amber-bright)" />
        </linearGradient>
      </defs>
      <text x="50" y="47" textAnchor="middle" fill="var(--amber)" fontFamily="Space Mono" fontSize="11" fontWeight="700">{pct}%</text>
      <text x="50" y="60" textAnchor="middle" fill="var(--muted)" fontFamily="Space Grotesk" fontSize="7">{YEAR}</text>
    </svg>
  )
}

export default function Overview({ quarters, projects, habits, habitLog, finance, onNav }) {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 1)
  const end   = new Date(now.getFullYear() + 1, 0, 1)
  const yearPct = Math.round(((now - start) / (end - start)) * 100)

  const currentQ = quarters.find(q => q.id === `q${Math.ceil((now.getMonth() + 1) / 3)}`)
  const activeProjects = projects.filter(p => p.status === 'in-progress')
  const doneProjects = projects.filter(p => p.status === 'completed')
  const today = now.toISOString().split('T')[0]
  const doneToday = habits.filter(h => habitLog[`${h.id}_${today}`]).length
  const savingsPct = Math.round((finance.saved / finance.annualTarget) * 100)

  const QUICK_STATS = [
    { label: 'Year Progress', value: `${yearPct}%`, sub: `${YEAR}`, color: 'var(--amber)', onClick: () => onNav('quarterly') },
    { label: 'Active Projects', value: activeProjects.length, sub: `${doneProjects.length} completed`, color: '#60a5fa', onClick: () => onNav('projects') },
    { label: "Today's Habits", value: `${doneToday}/${habits.length}`, sub: 'done today', color: '#4ade80', onClick: () => onNav('habits') },
    { label: 'Savings Goal', value: `${savingsPct}%`, sub: `$${finance.saved.toLocaleString()} saved`, color: '#fbbf24', onClick: () => onNav('finance') },
  ]

  return (
    <section>
      {/* Hero */}
      <div style={{ marginBottom: '36px' }}>
        <div className="section-label" style={{ marginBottom: '10px' }}>Personal Dashboard — {YEAR}</div>
        <h1
          className="font-serif"
          style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 300, lineHeight: 1.05, marginBottom: '12px' }}
        >
          Your Year,<br />
          <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>Your Roadmap.</span>
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--muted)', maxWidth: '480px', lineHeight: 1.7 }}>
          A three-layer system for clarity — quarterly focus, visual project board, and daily habit tracking.
          All in one cinematic space.
        </p>
      </div>

      {/* Quick stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px', marginBottom: '28px' }}>
        {QUICK_STATS.map(({ label, value, sub, color, onClick }) => (
          <div
            key={label}
            className="glass-card"
            onClick={onClick}
            style={{ padding: '16px', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <div className="font-mono" style={{ fontSize: '24px', color, lineHeight: 1, marginBottom: '4px' }}>{value}</div>
            <div style={{ fontSize: '12px', color: 'var(--warm-white)', marginBottom: '2px', fontWeight: 500 }}>{label}</div>
            <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Middle row: year ring + current quarter + weather */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '12px', marginBottom: '20px', alignItems: 'stretch' }}>
        {/* Year ring */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <YearProgressRing pct={yearPct} />
          <div style={{ textAlign: 'center' }}>
            <div className="section-label" style={{ marginBottom: '4px' }}>Currently in</div>
            <div className="font-serif" style={{ fontSize: '20px', color: 'var(--amber)' }}>{getCurrentQuarter()}</div>
          </div>
        </div>

        {/* Current quarter focus */}
        {currentQ && (
          <div className="glass-card" style={{ padding: '20px', cursor: 'pointer' }} onClick={() => onNav('quarterly')}>
            <div className="section-label" style={{ marginBottom: '8px' }}>Current Quarter Focus</div>
            <div className="font-serif" style={{ fontSize: '22px', fontStyle: 'italic', color: 'var(--warm-white)', marginBottom: '14px' }}>
              "{currentQ.theme}"
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '16px' }}>
              {currentQ.priorities.map((p, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', color: 'var(--warm-white)', opacity: 0.8 }}>
                  <span style={{ color: 'var(--amber)', flexShrink: 0 }}>◈</span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="progress-track">
              <div className="progress-fill progress-amber" style={{ width: `${currentQ.progress}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
              <span className="section-label">{currentQ.label} Progress</span>
              <span className="font-mono" style={{ fontSize: '10px', color: 'var(--amber)' }}>{currentQ.progress}%</span>
            </div>
          </div>
        )}

        {/* Weather widget */}
        <WeatherWidget />
      </div>

      {/* Active projects preview */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div className="section-label">Active Projects</div>
          <button className="btn btn-ghost btn-sm" onClick={() => onNav('projects')}>View All →</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px' }}>
          {activeProjects.slice(0, 4).map(p => (
            <div key={p.id} className="glass-card" style={{ padding: '12px' }} onClick={() => onNav('projects')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '7px' }}>
                <div style={{
                  width: '5px', height: '5px', borderRadius: '50%', flexShrink: 0,
                  background: { high: '#fb7185', medium: '#fbbf24', low: 'var(--muted)' }[p.priority],
                }} />
                <div style={{ fontSize: '12px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
              </div>
              <span className={`tag tag-${p.category}`}>{p.category}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
