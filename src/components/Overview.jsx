import WeatherWidget from './WeatherWidget'

const YEAR = new Date().getFullYear()

function calcProgress(priorities) {
  if (!priorities?.length) return 0
  return Math.round((priorities.filter(p => p.done).length / priorities.length) * 100)
}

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

export default function Overview({ quarters, projects, habits, habitLog, finance, todos = [], onToggleTodo, onNav }) {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 1)
  const end   = new Date(now.getFullYear() + 1, 0, 1)
  const yearPct = Math.round(((now - start) / (end - start)) * 100)

  const currentQ = quarters.find(q => q.id === `q${Math.ceil((now.getMonth() + 1) / 3)}`)
  const activeProjects = projects.filter(p => p.status === 'in-progress')
  const today = now.toISOString().split('T')[0]
  const todayTodos = todos.filter(t => t.dueDate === today || t.frequency === 'daily')
  const doneProjects = projects.filter(p => p.status === 'completed')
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
                  {p.text}
                </li>
              ))}
            </ul>
            <div className="progress-track">
              <div className="progress-fill progress-amber" style={{ width: `${calcProgress(currentQ.priorities)}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
              <span className="section-label">{currentQ.label} Progress</span>
              <span className="font-mono" style={{ fontSize: '10px', color: 'var(--amber)' }}>{calcProgress(currentQ.priorities)}%</span>
            </div>
          </div>
        )}

        {/* Weather widget */}
        <WeatherWidget />
      </div>

      {/* Bottom row: active projects + today's todos */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

        {/* Active projects */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div className="section-label">Active Projects</div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('projects')}>View All →</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {activeProjects.slice(0, 4).map(p => (
              <div key={p.id} className="glass-card" style={{ padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => onNav('projects')}>
                <div style={{
                  width: '5px', height: '5px', borderRadius: '50%', flexShrink: 0,
                  background: { high: '#fb7185', medium: '#fbbf24', low: 'var(--muted)' }[p.priority],
                }} />
                <div style={{ fontSize: '12px', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
                <span className={`tag tag-${p.category}`}>{p.category}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's todos */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div className="section-label">
              Today's Tasks
              <span className="font-mono" style={{ marginLeft: '6px', color: 'var(--amber)' }}>
                {todayTodos.filter(t => t.done).length}/{todayTodos.length}
              </span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('todos')}>View All →</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {todayTodos.length === 0 ? (
              <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--muted)', fontStyle: 'italic' }}>No tasks for today</span>
              </div>
            ) : todayTodos.slice(0, 5).map(t => (
              <div
                key={t.id}
                className="glass-card"
                style={{ padding: '9px 14px', display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer' }}
                onClick={() => onToggleTodo(t.id)}
              >
                <div style={{
                  width: '14px', height: '14px', flexShrink: 0,
                  border: `1.5px solid ${t.done ? 'var(--amber)' : 'var(--amber-dim)'}`,
                  borderRadius: '2px',
                  background: t.done ? 'var(--amber)' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s',
                }}>
                  {t.done && (
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                      <path d="M1 3L3 5L7 1" stroke="#080604" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span style={{
                  fontSize: '12px', flex: 1,
                  color: t.done ? 'var(--muted)' : 'var(--warm-white)',
                  textDecoration: t.done ? 'line-through' : 'none',
                  transition: 'all 0.2s',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {t.title}
                </span>
                <span style={{
                  fontSize: '9px', fontFamily: 'Space Mono',
                  color: { high: '#fb7185', medium: '#fbbf24', low: 'var(--muted)' }[t.priority],
                }}>
                  {t.priority}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}
