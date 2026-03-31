import { useState } from 'react'

const STARS = [1, 2, 3, 4, 5]

function StarRating({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: '3px' }}>
      {STARS.map(s => (
        <button
          key={s}
          onClick={() => onChange?.(s)}
          style={{
            background: 'none', border: 'none', padding: '0',
            fontSize: '14px', cursor: onChange ? 'pointer' : 'default',
            color: s <= value ? 'var(--amber)' : 'var(--muted)',
            transition: 'color 0.15s',
          }}
        >
          ★
        </button>
      ))}
    </div>
  )
}

function ReflectionCard({ entry }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className="glass-card"
      style={{ padding: '18px', cursor: 'pointer' }}
      onClick={() => setExpanded(e => !e)}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div>
          <div className="font-serif" style={{ fontSize: '16px', color: 'var(--amber)', marginBottom: '2px' }}>{entry.week}</div>
          <div className="font-mono" style={{ fontSize: '9px', color: 'var(--muted)' }}>{entry.date}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StarRating value={entry.rating} />
          <span style={{ color: 'var(--muted)', fontSize: '12px', transform: expanded ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}>▾</span>
        </div>
      </div>

      {/* Wins always visible */}
      <div style={{ fontSize: '12px', color: 'var(--warm-white)', opacity: 0.8, lineHeight: 1.5 }}>
        <span style={{ color: '#4ade80', marginRight: '5px' }}>◈</span>
        {entry.wins}
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div className="cin-divider" />
          <div style={{ marginTop: '8px' }}>
            <div className="section-label" style={{ marginBottom: '4px', color: '#fb7185' }}>Challenges</div>
            <div style={{ fontSize: '12px', color: 'var(--warm-white)', opacity: 0.7, lineHeight: 1.5 }}>{entry.challenges}</div>
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '4px', color: '#60a5fa' }}>Lessons Learned</div>
            <div style={{ fontSize: '12px', color: 'var(--warm-white)', opacity: 0.7, lineHeight: 1.5, fontStyle: 'italic' }}>"{entry.lessons}"</div>
          </div>
        </div>
      )}
    </div>
  )
}

function NewReflectionModal({ onClose, onAdd }) {
  const today = new Date()
  const weekNum = Math.ceil((((today - new Date(today.getFullYear(), 0, 1)) / 86400000) + 1) / 7)
  const [form, setForm] = useState({
    week: `Week ${weekNum}`,
    date: today.toISOString().split('T')[0],
    wins: '', challenges: '', lessons: '', rating: 3,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span className="font-serif" style={{ fontSize: '20px', color: 'var(--amber)' }}>Weekly Reflection</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '18px' }}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Week Label</div>
              <input value={form.week} onChange={e => set('week', e.target.value)} />
            </div>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Date</div>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
          </div>

          <div>
            <div className="section-label" style={{ marginBottom: '5px', color: '#4ade80' }}>Wins & Highlights</div>
            <textarea value={form.wins} onChange={e => set('wins', e.target.value)} placeholder="What went well this week?" />
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '5px', color: '#fb7185' }}>Challenges</div>
            <textarea value={form.challenges} onChange={e => set('challenges', e.target.value)} placeholder="What was difficult?" />
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '5px', color: '#60a5fa' }}>Key Lesson</div>
            <textarea value={form.lessons} onChange={e => set('lessons', e.target.value)} placeholder="What did you learn?" />
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '6px' }}>Week Rating</div>
            <StarRating value={form.rating} onChange={v => set('rating', v)} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-solid" onClick={() => { if (form.wins) { onAdd(form); onClose() } }}>
            Save Reflection
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ReflectionSection({ reflections, onAdd }) {
  const [showNew, setShowNew] = useState(false)

  const avgRating = reflections.length
    ? (reflections.reduce((s, r) => s + r.rating, 0) / reflections.length).toFixed(1)
    : '—'

  return (
    <section>
      <div className="section-label" style={{ marginBottom: '6px' }}>Personal Development</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2 className="font-serif" style={{ fontSize: '28px', fontWeight: 300, color: 'var(--warm-white)', lineHeight: 1.1 }}>
          Weekly <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>Reflections</span>
        </h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div className="font-mono" style={{ fontSize: '14px', color: 'var(--amber)' }}>{avgRating} ★</div>
            <div className="section-label">Avg rating</div>
          </div>
          <button className="btn btn-solid" onClick={() => setShowNew(true)}>+ This Week</button>
        </div>
      </div>

      {/* Prompt cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px', marginBottom: '20px' }}>
        {[
          { q: 'What moved you forward?', icon: '🚀', color: '#4ade80' },
          { q: 'What slowed you down?', icon: '🌊', color: '#fb7185' },
          { q: 'What would you repeat?', icon: '🔄', color: '#60a5fa' },
          { q: 'What needs to change?', icon: '⚡', color: '#c084fc' },
        ].map(({ q, icon, color }) => (
          <div key={q} className="glass-card" style={{ padding: '14px', cursor: 'pointer' }} onClick={() => setShowNew(true)}>
            <div style={{ fontSize: '18px', marginBottom: '6px' }}>{icon}</div>
            <div className="font-serif" style={{ fontSize: '13px', fontStyle: 'italic', color, lineHeight: 1.4 }}>{q}</div>
          </div>
        ))}
      </div>

      {/* Entries */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {reflections.length === 0 ? (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
            <div className="font-serif" style={{ fontSize: '18px', fontStyle: 'italic', color: 'var(--muted)', marginBottom: '8px' }}>
              "The unexamined life is not worth living."
            </div>
            <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Start your first weekly reflection above.</div>
          </div>
        ) : reflections.map(r => (
          <ReflectionCard key={r.id} entry={r} />
        ))}
      </div>

      {showNew && <NewReflectionModal onClose={() => setShowNew(false)} onAdd={onAdd} />}
    </section>
  )
}
