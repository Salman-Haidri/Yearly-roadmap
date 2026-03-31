import { useState } from 'react'

const STATUS_STYLE = {
  planned:   { color: '#60a5fa', bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.25)',  label: 'Planned' },
  completed: { color: '#4ade80', bg: 'rgba(74,222,128,0.08)',  border: 'rgba(74,222,128,0.25)',  label: 'Completed' },
  dreaming:  { color: '#c084fc', bg: 'rgba(192,132,252,0.08)', border: 'rgba(192,132,252,0.25)', label: 'Dreaming' },
}

function TravelCard({ trip, onStatusChange }) {
  const s = STATUS_STYLE[trip.status] || STATUS_STYLE.planned

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '28px', lineHeight: 1 }}>{trip.emoji}</span>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--warm-white)' }}>{trip.destination}</div>
            <div className="font-mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>{trip.dates}</div>
          </div>
        </div>
        <select
          value={trip.status}
          onChange={e => onStatusChange(trip.id, e.target.value)}
          style={{
            fontSize: '9px', padding: '2px 6px', width: 'auto',
            color: s.color, background: s.bg, borderColor: s.border,
            fontFamily: 'Space Mono', letterSpacing: '0.05em', textTransform: 'uppercase',
          }}
        >
          {Object.keys(STATUS_STYLE).map(k => (
            <option key={k} value={k}>{STATUS_STYLE[k].label}</option>
          ))}
        </select>
      </div>

      <div className="cin-divider" />

      {/* Budget */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Budget</span>
        <span className="font-mono" style={{ fontSize: '14px', color: '#fbbf24' }}>${trip.budget.toLocaleString()}</span>
      </div>

      {/* Notes */}
      {trip.notes && (
        <p style={{ fontSize: '11px', color: 'var(--muted)', lineHeight: 1.5 }}>{trip.notes}</p>
      )}

      {/* Tags */}
      {trip.tags?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {trip.tags.map((t, i) => (
            <span key={i} className="tag tag-travel">{t}</span>
          ))}
        </div>
      )}
    </div>
  )
}

function NewTravelModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ destination: '', emoji: '🌍', dates: '', status: 'planned', budget: '', notes: '', tags: [] })
  const [tagInput, setTagInput] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      set('tags', [...form.tags, tagInput.trim()])
      setTagInput('')
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span className="font-serif" style={{ fontSize: '20px', color: 'var(--amber)' }}>Plan a Trip</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '18px' }}>✕</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: '8px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Emoji</div>
              <input value={form.emoji} onChange={e => set('emoji', e.target.value)} style={{ textAlign: 'center', fontSize: '20px' }} />
            </div>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Destination</div>
              <input value={form.destination} onChange={e => set('destination', e.target.value)} placeholder="Tokyo, Japan..." />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Dates</div>
              <input value={form.dates} onChange={e => set('dates', e.target.value)} placeholder="Oct 2025..." />
            </div>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Budget ($)</div>
              <input type="number" value={form.budget} onChange={e => set('budget', Number(e.target.value))} placeholder="2000" />
            </div>
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '5px' }}>Status</div>
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              {Object.entries(STATUS_STYLE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '5px' }}>Notes</div>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Highlights, must-sees, ideas..." />
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '5px' }}>Tags (Enter to add)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '5px' }}>
              {form.tags.map((t, i) => (
                <span key={i} className="tag tag-travel" style={{ cursor: 'pointer' }} onClick={() => set('tags', form.tags.filter((_, j) => j !== i))}>
                  {t} ✕
                </span>
              ))}
            </div>
            <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="solo, beach, culture..." />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-solid" onClick={() => { if (form.destination) { onAdd(form); onClose() } }}>
            Add Trip
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TravelPlanning({ travel, onAdd, onStatusChange }) {
  const [showNew, setShowNew] = useState(false)

  const planned   = travel.filter(t => t.status === 'planned')
  const completed = travel.filter(t => t.status === 'completed')
  const dreaming  = travel.filter(t => t.status === 'dreaming')

  const totalBudget = travel.filter(t => t.status !== 'completed').reduce((s, t) => s + t.budget, 0)

  return (
    <section>
      <div className="section-label" style={{ marginBottom: '6px' }}>Travel & Adventure</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2 className="font-serif" style={{ fontSize: '28px', fontWeight: 300, color: 'var(--warm-white)', lineHeight: 1.1 }}>
          Where <span style={{ color: '#60a5fa', fontStyle: 'italic' }}>Next?</span>
        </h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div className="font-mono" style={{ fontSize: '14px', color: '#fbbf24' }}>${totalBudget.toLocaleString()}</div>
            <div className="section-label">Trip budget</div>
          </div>
          <button className="btn btn-solid" onClick={() => setShowNew(true)}>+ Add Trip</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {[
          { label: 'Planned', count: planned.length, color: '#60a5fa' },
          { label: 'Completed', count: completed.length, color: '#4ade80' },
          { label: 'Dreaming', count: dreaming.length, color: '#c084fc' },
        ].map(({ label, count, color }) => (
          <div key={label} className="glass-card" style={{ padding: '10px 16px' }}>
            <div className="font-mono" style={{ fontSize: '20px', color, lineHeight: 1 }}>{count}</div>
            <div className="section-label" style={{ marginTop: '3px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
        {travel.map(t => (
          <TravelCard key={t.id} trip={t} onStatusChange={onStatusChange} />
        ))}
      </div>

      {showNew && <NewTravelModal onClose={() => setShowNew(false)} onAdd={onAdd} />}
    </section>
  )
}
