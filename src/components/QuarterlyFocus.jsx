import { useState } from 'react'

const QUARTER_COLORS = {
  q1: { accent: '#e8a94a', dim: '#7a5520', glow: 'rgba(232,169,74,0.08)' },
  q2: { accent: '#60a5fa', dim: '#1e3a5f', glow: 'rgba(96,165,250,0.08)' },
  q3: { accent: '#4ade80', dim: '#16532a', glow: 'rgba(74,222,128,0.08)' },
  q4: { accent: '#c084fc', dim: '#4a1d79', glow: 'rgba(192,132,252,0.08)' },
}

const CAT_COLORS = {
  health:   '#4ade80',
  finance:  '#fbbf24',
  travel:   '#60a5fa',
  career:   '#c084fc',
  personal: '#fb7185',
  project:  '#00e5ff',
}

const QUARTER_MONTHS = {
  q1: [0, 1, 2],
  q2: [3, 4, 5],
  q3: [6, 7, 8],
  q4: [9, 10, 11],
}

function getProjectsForQuarter(projects, quarterId) {
  const months = QUARTER_MONTHS[quarterId]
  return projects.filter(p => {
    if (!p.targetDate) return false
    const m = new Date(p.targetDate).getMonth()
    return months.includes(m)
  })
}

function calcProgress(priorities) {
  if (!priorities.length) return 0
  return Math.round((priorities.filter(p => p.done).length / priorities.length) * 100)
}

function Checkbox({ done, accent, size = 15 }) {
  return (
    <div style={{
      width: size, height: size, flexShrink: 0,
      border: `1.5px solid ${done ? accent : accent + '55'}`,
      borderRadius: '2px',
      background: done ? accent : 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all 0.2s ease',
      boxShadow: done ? `0 0 6px ${accent}66` : 'none',
    }}>
      {done && (
        <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
          <path d="M1 3L3 5L7 1" stroke="#080604" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  )
}

function EditModal({ quarter, onClose, onSave }) {
  const colors = QUARTER_COLORS[quarter.id]
  const [theme, setTheme] = useState(quarter.theme)
  const [priorities, setPriorities] = useState(quarter.priorities.map(p => p.text))
  const [newPriority, setNewPriority] = useState('')

  const addPriority = () => {
    if (newPriority.trim()) {
      setPriorities(p => [...p, newPriority.trim()])
      setNewPriority('')
    }
  }
  const removePriority = (i) => setPriorities(p => p.filter((_, idx) => idx !== i))
  const updatePriority = (i, val) => setPriorities(p => p.map((item, idx) => idx === i ? val : item))

  const handleSave = () => {
    const merged = priorities.map((text, i) => ({
      text,
      done: quarter.priorities[i]?.done ?? false,
    }))
    onSave({ theme, priorities: merged })
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div className="section-label" style={{ color: colors.accent, marginBottom: '4px' }}>{quarter.months}</div>
            <span className="font-serif" style={{ fontSize: '22px', color: colors.accent }}>{quarter.label} — Edit</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div className="section-label" style={{ marginBottom: '6px' }}>Quarter Theme</div>
            <input value={theme} onChange={e => setTheme(e.target.value)} placeholder="e.g. Build the Foundation" style={{ fontStyle: 'italic' }} />
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '8px' }}>Priorities</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
              {priorities.map((p, i) => (
                <div key={i} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ color: colors.accent, fontSize: '12px', flexShrink: 0 }}>◈</span>
                  <input value={p} onChange={e => updatePriority(i, e.target.value)} style={{ flex: 1 }} />
                  <button
                    onClick={() => removePriority(i)}
                    style={{
                      background: 'none', border: '1px solid rgba(251,113,133,0.25)',
                      color: '#fb7185', width: '24px', height: '24px', borderRadius: '1px',
                      cursor: 'pointer', fontSize: '12px', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >✕</button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input value={newPriority} onChange={e => setNewPriority(e.target.value)} onKeyDown={e => e.key === 'Enter' && addPriority()} placeholder="Add a priority..." style={{ flex: 1 }} />
              <button onClick={addPriority} className="btn btn-solid" style={{ whiteSpace: 'nowrap', background: colors.accent, borderColor: colors.accent }}>+ Add</button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '24px', justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-solid" style={{ background: colors.accent, borderColor: colors.accent, color: 'var(--black)' }} onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}

function QuarterCard({ quarter, quarterProjects, isActive, onClick, onTogglePriority, onToggleProject, onEdit }) {
  const colors = QUARTER_COLORS[quarter.id]
  const isCurrentQ = quarter.id === getCurrentQuarter()
  const progress = calcProgress(quarter.priorities)
  const doneCount = quarter.priorities.filter(p => p.done).length
  const doneProjects = quarterProjects.filter(p => p.status === 'completed').length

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
      {/* Now indicator */}
      {isCurrentQ && (
        <div style={{
          position: 'absolute', top: '10px',
          right: isActive ? '40px' : '10px',
          display: 'flex', alignItems: 'center', gap: '5px',
          transition: 'right 0.3s ease',
        }}>
          <div className="pulse-dot" style={{ background: colors.accent, boxShadow: `0 0 5px ${colors.accent}` }} />
          <span className="section-label" style={{ color: colors.accent }}>Now</span>
        </div>
      )}

      {/* Edit button */}
      {isActive && (
        <button
          onClick={e => { e.stopPropagation(); onEdit() }}
          title="Edit quarter"
          style={{
            position: 'absolute', top: '10px', right: '10px',
            background: 'rgba(255,255,255,0.04)', border: `1px solid ${colors.accent}44`,
            color: colors.accent, width: '24px', height: '24px', borderRadius: '1px',
            cursor: 'pointer', fontSize: '13px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >✎</button>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div>
          <div className="section-label" style={{ color: colors.accent, marginBottom: '4px' }}>{quarter.months}</div>
          <div className="font-serif" style={{ fontSize: '28px', color: colors.accent, lineHeight: 1 }}>{quarter.label}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="font-mono" style={{ fontSize: '20px', color: colors.accent, opacity: 0.6, lineHeight: 1 }}>{progress}%</div>
          <div className="section-label" style={{ marginTop: '2px' }}>{doneCount}/{quarter.priorities.length} done</div>
        </div>
      </div>

      <div className="cin-divider" style={{ marginBottom: '12px' }} />

      {/* Theme */}
      <div className="font-serif" style={{ fontSize: '17px', fontStyle: 'italic', color: 'var(--warm-white)', marginBottom: '12px', lineHeight: 1.3, opacity: 0.85 }}>
        "{quarter.theme}"
      </div>

      {/* Priorities */}
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
        {quarter.priorities.map((p, i) => (
          <li
            key={i}
            onClick={e => { e.stopPropagation(); onTogglePriority(quarter.id, i) }}
            style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer', userSelect: 'none' }}
          >
            <Checkbox done={p.done} accent={colors.accent} />
            <span style={{
              fontSize: '14px',
              color: p.done ? 'var(--muted)' : 'var(--warm-white)',
              textDecoration: p.done ? 'line-through' : 'none',
              transition: 'all 0.25s ease',
              lineHeight: 1.4,
            }}>
              {p.text}
            </span>
          </li>
        ))}
      </ul>

      {/* Projects section */}
      {quarterProjects.length > 0 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div style={{ flex: 1, height: '1px', background: `${colors.accent}20` }} />
            <span className="section-label" style={{ color: colors.accent, fontSize: '8px' }}>
              Projects · {doneProjects}/{quarterProjects.length}
            </span>
            <div style={{ flex: 1, height: '1px', background: `${colors.accent}20` }} />
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
            {quarterProjects.map(project => {
              const done = project.status === 'completed'
              const catColor = CAT_COLORS[project.category] || 'var(--amber)'
              return (
                <li
                  key={project.id}
                  onClick={e => { e.stopPropagation(); onToggleProject(project) }}
                  style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer', userSelect: 'none' }}
                >
                  <Checkbox done={done} accent={catColor} size={13} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontSize: '13px',
                      color: done ? 'var(--muted)' : 'var(--warm-white)',
                      textDecoration: done ? 'line-through' : 'none',
                      transition: 'all 0.25s ease',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      flex: 1,
                    }}>
                      {project.title}
                    </span>
                    <span style={{
                      fontSize: '10px', fontFamily: 'Space Mono', letterSpacing: '0.05em',
                      color: catColor, opacity: 0.7, flexShrink: 0,
                    }}>
                      {project.category}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      {/* Progress bar */}
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${progress}%`,
            background: `linear-gradient(90deg, ${colors.dim}, ${colors.accent})`,
            boxShadow: progress > 0 ? `0 0 6px ${colors.accent}44` : 'none',
          }}
        />
      </div>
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

export default function QuarterlyFocus({ quarters, projects, onUpdate, onTogglePriority, onUpdateProject }) {
  const [activeQ, setActiveQ] = useState(getCurrentQuarter())
  const [editingQ, setEditingQ] = useState(null)

  const totalProgress = Math.round(quarters.reduce((s, q) => s + calcProgress(q.priorities), 0) / quarters.length)
  const editingQuarter = quarters.find(q => q.id === editingQ)

  const handleToggleProject = (project) => {
    const newStatus = project.status === 'completed' ? 'in-progress' : 'completed'
    onUpdateProject(project.id, { status: newStatus })
  }

  return (
    <section style={{ position: 'relative' }}>
      <div className="layer-num">1</div>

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

      <div style={{ marginBottom: '24px' }}>
        <div className="progress-track" style={{ height: '3px' }}>
          <div className="progress-fill progress-amber" style={{ width: `${totalProgress}%` }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {quarters.map(q => (
          <QuarterCard
            key={q.id}
            quarter={q}
            quarterProjects={getProjectsForQuarter(projects, q.id)}
            isActive={activeQ === q.id}
            onClick={() => setActiveQ(activeQ === q.id ? null : q.id)}
            onTogglePriority={onTogglePriority}
            onToggleProject={handleToggleProject}
            onEdit={() => setEditingQ(q.id)}
          />
        ))}
      </div>

      <p style={{ marginTop: '12px', fontSize: '11px', color: 'var(--muted)' }}>
        Click a priority or project to mark complete · Click ✎ to edit
      </p>

      {editingQuarter && (
        <EditModal
          quarter={editingQuarter}
          onClose={() => setEditingQ(null)}
          onSave={(updates) => onUpdate(editingQuarter.id, updates)}
        />
      )}
    </section>
  )
}
