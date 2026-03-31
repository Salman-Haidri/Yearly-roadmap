import { getCurrentWeekDays } from '../hooks/useStore'

const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const COLOR_MAP = {
  amber:  { fill: 'var(--amber)',  track: 'rgba(200,145,58,0.1)' },
  neon:   { fill: 'var(--neon)',   track: 'rgba(0,229,255,0.08)' },
  green:  { fill: '#4ade80',       track: 'rgba(74,222,128,0.08)' },
  blue:   { fill: '#60a5fa',       track: 'rgba(96,165,250,0.08)' },
  purple: { fill: '#c084fc',       track: 'rgba(192,132,252,0.08)' },
  pink:   { fill: '#fb7185',       track: 'rgba(251,113,133,0.08)' },
}

function HabitRow({ habit, weekDays, habitLog, toggleHabit, today }) {
  const colors = COLOR_MAP[habit.color] || COLOR_MAP.amber
  const doneDays = weekDays.filter(d => habitLog[`${habit.id}_${d}`]).length
  const pct = Math.round((doneDays / 7) * 100)
  const isToday = (d) => d === today

  return (
    <div
      className="glass-card"
      style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '16px' }}
    >
      {/* Habit info */}
      <div style={{ width: '140px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
          <span style={{ fontSize: '14px' }}>{habit.icon}</span>
          <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--warm-white)' }}>{habit.name}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ flex: 1, height: '2px', background: colors.track, borderRadius: '1px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: colors.fill, borderRadius: '1px', transition: 'width 0.5s ease' }} />
          </div>
          <span className="font-mono" style={{ fontSize: '9px', color: colors.fill, flexShrink: 0 }}>{doneDays}/7</span>
        </div>
      </div>

      {/* Day cells */}
      <div style={{ display: 'flex', gap: '5px', flex: 1, justifyContent: 'space-between' }}>
        {weekDays.map((d, i) => {
          const done = !!habitLog[`${habit.id}_${d}`]
          const todayMark = isToday(d)
          return (
            <div key={d} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <span
                className="section-label"
                style={{ color: todayMark ? colors.fill : 'var(--muted)', fontSize: '8px' }}
              >
                {DAYS_SHORT[i]}
              </span>
              <div
                className={`habit-cell${done ? ' done' : ''}`}
                style={done ? { background: colors.fill, borderColor: colors.fill } : {}}
                onClick={() => toggleHabit(habit.id, d)}
                title={`${habit.name} — ${DAYS_SHORT[i]}`}
              >
                {done && (
                  <svg width="8" height="7" viewBox="0 0 8 7" fill="none">
                    <path d="M1 3.5L3 5.5L7 1.5" stroke="#08060400" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              {todayMark && (
                <div style={{ width: '3px', height: '3px', borderRadius: '50%', background: colors.fill }} />
              )}
            </div>
          )
        })}
      </div>

      {/* Week score */}
      <div style={{ textAlign: 'right', flexShrink: 0, width: '40px' }}>
        <div className="font-mono" style={{ fontSize: '16px', color: colors.fill, lineHeight: 1 }}>{pct}%</div>
        <div className="section-label" style={{ marginTop: '2px', fontSize: '8px' }}>week</div>
      </div>
    </div>
  )
}

export default function HabitTracker({ habits, habitLog, toggleHabit }) {
  const weekDays = getCurrentWeekDays()
  const today = new Date().toISOString().split('T')[0]

  const totalDone = habits.reduce((s, h) => {
    return s + weekDays.filter(d => habitLog[`${h.id}_${d}`]).length
  }, 0)
  const totalPossible = habits.length * 7
  const weekScore = Math.round((totalDone / totalPossible) * 100)

  // Which habits were done today
  const doneToday = habits.filter(h => habitLog[`${h.id}_${today}`]).length

  // Streak: consecutive days all habits done (simplified: current streak of any habit)
  const getStreak = () => {
    let streak = 0
    const days = [...weekDays].reverse()
    for (const d of days) {
      const anyDone = habits.some(h => habitLog[`${h.id}_${d}`])
      if (anyDone) streak++
      else break
    }
    return streak
  }

  return (
    <section style={{ position: 'relative' }}>
      <div className="layer-num">3</div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <div className="section-label" style={{ marginBottom: '6px' }}>Layer 03 — Weekly Habit Tracker</div>
          <h2 className="font-serif" style={{ fontSize: '32px', fontWeight: 300, color: 'var(--warm-white)', lineHeight: 1.1 }}>
            Small Acts,<br />
            <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>Every Day</span>
          </h2>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            { label: "Today's Habits", value: `${doneToday}/${habits.length}`, color: 'var(--amber)' },
            { label: 'Week Score', value: `${weekScore}%`, color: '#4ade80' },
            { label: 'Day Streak', value: `${getStreak()}d`, color: 'var(--neon)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass-card" style={{ padding: '10px 16px', textAlign: 'center' }}>
              <div className="font-mono" style={{ fontSize: '20px', color, lineHeight: 1 }}>{value}</div>
              <div className="section-label" style={{ marginTop: '3px' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Week header */}
      <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'flex-end', paddingRight: '0' }}>
        <div className="glass-card" style={{ padding: '6px 14px', display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
          <span className="section-label">Week Progress</span>
          <div style={{ width: '120px', height: '2px', background: 'rgba(200,145,58,0.08)', borderRadius: '1px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${weekScore}%`, background: 'linear-gradient(90deg, var(--amber-dim), var(--amber-bright))', borderRadius: '1px' }} />
          </div>
          <span className="font-mono" style={{ fontSize: '10px', color: 'var(--amber)' }}>{weekScore}%</span>
        </div>
      </div>

      {/* Habit rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {habits.map(habit => (
          <HabitRow
            key={habit.id}
            habit={habit}
            weekDays={weekDays}
            habitLog={habitLog}
            toggleHabit={toggleHabit}
            today={today}
          />
        ))}
      </div>

      {/* Legend note */}
      <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div className="pulse-dot" />
        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Click any cell to mark complete · Dot indicates today</span>
      </div>
    </section>
  )
}
