const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function BarChart({ data, label, color, unit, max }) {
  const peak = max || Math.max(...data, 1)
  return (
    <div className="glass-card" style={{ padding: '16px' }}>
      <div className="section-label" style={{ marginBottom: '12px' }}>{label}</div>
      <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '60px' }}>
        {data.map((val, i) => {
          const pct = Math.round((val / peak) * 100)
          const isToday = i === new Date().getDay() - 1
          return (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}>
              <div style={{ fontSize: '8px', fontFamily: 'Space Mono', color: color, opacity: 0.7 }}>
                {val > 0 ? val : ''}
              </div>
              <div style={{
                width: '100%', height: `${pct}%`, minHeight: val > 0 ? '3px' : '0',
                background: isToday ? color : color + '60',
                borderRadius: '1px 1px 0 0',
                boxShadow: isToday ? `0 0 6px ${color}55` : 'none',
                transition: 'height 0.8s cubic-bezier(0.16,1,0.3,1)',
              }} />
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: '2px', marginTop: '6px' }}>
        {DAYS_SHORT.map((d, i) => (
          <div key={i} style={{ flex: 1, textAlign: 'center' }}>
            <span className="section-label" style={{ fontSize: '7px' }}>{d}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: '8px', textAlign: 'right' }}>
        <span className="font-mono" style={{ fontSize: '9px', color }}>
          Total: {data.reduce((s, v) => s + v, 0)}{unit}
        </span>
      </div>
    </div>
  )
}

function WeightChart({ data }) {
  const min = Math.min(...data) - 1
  const max = Math.max(...data) + 1
  const range = max - min
  const w = 100 / (data.length - 1)

  const points = data.map((v, i) => {
    const x = i * w
    const y = 100 - ((v - min) / range) * 90
    return `${x},${y}`
  }).join(' ')

  return (
    <div className="glass-card" style={{ padding: '16px' }}>
      <div className="section-label" style={{ marginBottom: '12px' }}>Weight Trend (kg)</div>
      <svg viewBox="0 0 100 100" style={{ width: '100%', height: '70px' }} preserveAspectRatio="none">
        <defs>
          <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline
          points={`0,100 ${points} 100,100`}
          fill="url(#weightGrad)"
        />
        <polyline
          points={points}
          fill="none"
          stroke="#fb7185"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {data.map((v, i) => (
          <circle key={i} cx={i * w} cy={100 - ((v - min) / range) * 90} r="1.5" fill="#fb7185" />
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
        <span className="font-mono" style={{ fontSize: '9px', color: 'var(--muted)' }}>Start: {data[0]}kg</span>
        <span className="font-mono" style={{ fontSize: '9px', color: '#4ade80' }}>
          {data[0] > data[data.length - 1] ? '↓' : '↑'} {Math.abs(data[0] - data[data.length - 1]).toFixed(1)}kg
        </span>
        <span className="font-mono" style={{ fontSize: '9px', color: 'var(--muted)' }}>Now: {data[data.length - 1]}kg</span>
      </div>
    </div>
  )
}

function WorkoutRow({ workouts }) {
  const colors = {
    'Run': { bg: 'rgba(74,222,128,0.1)', color: '#4ade80', border: 'rgba(74,222,128,0.25)' },
    'Gym': { bg: 'rgba(192,132,252,0.1)', color: '#c084fc', border: 'rgba(192,132,252,0.25)' },
    'Rest': { bg: 'rgba(107,95,74,0.06)', color: 'var(--muted)', border: 'var(--border)' },
  }
  return (
    <div className="glass-card" style={{ padding: '16px' }}>
      <div className="section-label" style={{ marginBottom: '12px' }}>Workout Schedule</div>
      <div style={{ display: 'flex', gap: '6px' }}>
        {workouts.map((w, i) => {
          const s = colors[w] || colors['Rest']
          const isToday = i === new Date().getDay() - 1
          return (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              <div style={{
                width: '100%', padding: '6px 2px', textAlign: 'center',
                fontSize: '9px', fontFamily: 'Space Mono',
                background: s.bg, color: s.color, border: `1px solid ${s.border}`,
                borderRadius: '1px',
                boxShadow: isToday ? `0 0 8px ${s.color}33` : 'none',
                fontWeight: isToday ? '700' : '400',
              }}>
                {w}
              </div>
              <span className="section-label" style={{ fontSize: '7px' }}>{DAYS_SHORT[i]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function HealthTracker({ health }) {
  const avgSteps = Math.round(health.steps.reduce((s, v) => s + v, 0) / health.steps.length)
  const totalKm = health.weeklyRunKm.reduce((s, v) => s + v, 0)

  return (
    <section>
      <div className="section-label" style={{ marginBottom: '6px' }}>Health & Wellness</div>
      <h2 className="font-serif" style={{ fontSize: '28px', fontWeight: 300, color: 'var(--warm-white)', marginBottom: '20px', lineHeight: 1.1 }}>
        Body & <span style={{ color: '#4ade80', fontStyle: 'italic' }}>Movement</span>
      </h2>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {[
          { label: 'Weekly Run', value: `${totalKm}km`, color: '#4ade80' },
          { label: 'Avg Steps', value: avgSteps.toLocaleString(), color: 'var(--amber)' },
          { label: 'Step Goal', value: health.stepGoal.toLocaleString(), color: '#60a5fa' },
          { label: 'Goal Pct', value: `${Math.round((avgSteps / health.stepGoal) * 100)}%`, color: '#c084fc' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card" style={{ padding: '10px 16px', flex: 1, minWidth: '100px' }}>
            <div className="font-mono" style={{ fontSize: '18px', color, lineHeight: 1 }}>{value}</div>
            <div className="section-label" style={{ marginTop: '3px' }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
        <BarChart data={health.weeklyRunKm} label="Running (km)" color="#4ade80" unit="km" />
        <BarChart data={health.steps} label="Daily Steps" color="var(--amber)" unit="" max={health.stepGoal * 1.2} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <WorkoutRow workouts={health.workouts} />
        <WeightChart data={health.weight} />
      </div>
    </section>
  )
}
