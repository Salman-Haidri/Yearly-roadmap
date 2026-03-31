import { useState } from 'react'

const PRIORITIES = ['high', 'medium', 'low']
const FREQUENCIES = ['daily', 'weekly', 'monthly', 'once']
const TABS = ['all', 'daily', 'weekly', 'monthly']

const PRIORITY_COLOR = {
  high:   { color: '#fb7185', bg: 'rgba(251,113,133,0.08)', border: 'rgba(251,113,133,0.25)' },
  medium: { color: '#fbbf24', bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.25)' },
  low:    { color: 'var(--muted)', bg: 'rgba(107,95,74,0.06)', border: 'var(--border)' },
}

const FREQ_COLOR = {
  daily:   { color: '#4ade80',  border: 'rgba(74,222,128,0.25)',  bg: 'rgba(74,222,128,0.06)' },
  weekly:  { color: '#60a5fa',  border: 'rgba(96,165,250,0.25)',  bg: 'rgba(96,165,250,0.06)' },
  monthly: { color: '#c084fc',  border: 'rgba(192,132,252,0.25)', bg: 'rgba(192,132,252,0.06)' },
  once:    { color: 'var(--amber)', border: 'rgba(200,145,58,0.25)', bg: 'rgba(200,145,58,0.06)' },
}

function isOverdue(dueDate, done) {
  if (!dueDate || done) return false
  return new Date(dueDate) < new Date(new Date().toDateString())
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const today = new Date(new Date().toDateString())
  const diff = Math.round((d - today) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff < 0) return `${Math.abs(diff)}d overdue`
  if (diff < 7) return `in ${diff}d`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function TodoModal({ todo, onClose, onSave }) {
  const [form, setForm] = useState(todo || {
    title: '', dueDate: '', priority: 'medium', frequency: 'once', remark: '', done: false,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span className="font-serif" style={{ fontSize: '20px', color: 'var(--amber)' }}>
            {todo ? 'Edit Task' : 'New Task'}
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <div className="section-label" style={{ marginBottom: '5px' }}>Title</div>
            <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="What needs to be done?" autoFocus />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Priority</div>
              <select value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Frequency</div>
              <select value={form.frequency} onChange={e => set('frequency', e.target.value)}>
                {FREQUENCIES.map(f => <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '5px' }}>Due Date</div>
            <input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
          </div>
          <div>
            <div className="section-label" style={{ marginBottom: '5px' }}>Remark</div>
            <textarea value={form.remark} onChange={e => set('remark', e.target.value)} placeholder="Optional notes..." style={{ minHeight: '50px' }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-solid" onClick={() => { if (form.title.trim()) { onSave(form); onClose() } }}>
            {todo ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </div>
    </div>
  )
}

function TodoItem({ todo, onToggle, onEdit, onDelete }) {
  const pc = PRIORITY_COLOR[todo.priority] || PRIORITY_COLOR.low
  const fc = FREQ_COLOR[todo.frequency] || FREQ_COLOR.once
  const overdue = isOverdue(todo.dueDate, todo.done)
  const [showRemark, setShowRemark] = useState(false)

  return (
    <div
      className="glass-card"
      style={{
        padding: '12px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        borderColor: overdue ? 'rgba(251,113,133,0.3)' : 'var(--border)',
        opacity: todo.done ? 0.6 : 1,
        transition: 'opacity 0.3s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Checkbox — only this toggles done */}
        <div
          onClick={e => { e.stopPropagation(); onToggle(todo.id) }}
          style={{
            width: '17px', height: '17px', flexShrink: 0,
            border: `1.5px solid ${todo.done ? 'var(--amber)' : 'var(--amber-dim)'}`,
            borderRadius: '2px',
            background: todo.done ? 'var(--amber)' : 'transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: todo.done ? '0 0 6px rgba(200,145,58,0.4)' : 'none',
          }}
        >
          {todo.done && (
            <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
              <path d="M1 3.5L3.5 6L8 1" stroke="#080604" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>

        {/* Title — clicking opens edit */}
        <span
          style={{
            flex: 1,
            fontSize: '14px',
            fontWeight: 500,
            color: todo.done ? 'var(--muted)' : 'var(--warm-white)',
            textDecoration: todo.done ? 'line-through' : 'none',
            transition: 'all 0.25s ease',
            cursor: 'pointer',
          }}
          onClick={() => onEdit(todo)}
        >
          {todo.title}
        </span>

        {/* Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
          <span style={{
            fontSize: '9px', fontFamily: 'Space Mono', letterSpacing: '0.06em', textTransform: 'uppercase',
            padding: '2px 6px', borderRadius: '1px',
            color: pc.color, background: pc.bg, border: `1px solid ${pc.border}`,
          }}>
            {todo.priority}
          </span>
          <span style={{
            fontSize: '9px', fontFamily: 'Space Mono', letterSpacing: '0.06em', textTransform: 'uppercase',
            padding: '2px 6px', borderRadius: '1px',
            color: fc.color, background: fc.bg, border: `1px solid ${fc.border}`,
          }}>
            {todo.frequency}
          </span>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
          <button
            onClick={() => onEdit(todo)}
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '13px', padding: '2px 4px', transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--amber)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}
          >✎</button>
          <button
            onClick={() => onDelete(todo.id)}
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '13px', padding: '2px 4px', transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#fb7185'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}
          >✕</button>
        </div>
      </div>

      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '27px' }}>
        {todo.dueDate && (
          <span className="font-mono" style={{ fontSize: '10px', color: overdue ? '#fb7185' : 'var(--muted)' }}>
            {overdue && '⚠ '}{formatDate(todo.dueDate)}
          </span>
        )}
        {todo.remark && (
          <button
            onClick={() => setShowRemark(r => !r)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '10px', color: showRemark ? 'var(--amber)' : 'var(--muted)',
              fontFamily: 'Space Mono', padding: 0, transition: 'color 0.15s',
            }}
          >
            {showRemark ? '▾ hide note' : '▸ note'}
          </button>
        )}
      </div>

      {/* Remark */}
      {showRemark && todo.remark && (
        <div style={{
          paddingLeft: '27px',
          fontSize: '12px', color: 'var(--muted)',
          fontStyle: 'italic', lineHeight: 1.5,
          borderLeft: '2px solid var(--amber-dim)',
          marginLeft: '27px', paddingLeft: '10px',
        }}>
          {todo.remark}
        </div>
      )}
    </div>
  )
}

function getFilteredTodos(todos, tab) {
  if (tab === 'all') return todos
  return todos.filter(t => t.frequency === tab)
}

export default function TodoList({ todos, onAdd, onToggle, onUpdate, onDelete }) {
  const [activeTab, setActiveTab] = useState('all')
  const [showDone, setShowDone] = useState(false)
  const [modal, setModal] = useState(null) // null | 'new' | todo object
  const [sortBy, setSortBy] = useState('dueDate') // 'dueDate' | 'priority'

  const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

  const filtered = getFilteredTodos(todos, activeTab)
  const pending = filtered.filter(t => !t.done).sort((a, b) => {
    if (sortBy === 'priority') return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    if (!a.dueDate) return 1
    if (!b.dueDate) return -1
    return new Date(a.dueDate) - new Date(b.dueDate)
  })
  const done = filtered.filter(t => t.done)

  const handleSave = (form) => {
    if (modal && modal.id) onUpdate(modal.id, form)
    else onAdd(form)
  }

  const tabCounts = TABS.reduce((acc, tab) => {
    const t = getFilteredTodos(todos, tab)
    acc[tab] = { total: t.length, pending: t.filter(x => !x.done).length }
    return acc
  }, {})

  return (
    <section style={{ position: 'relative' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <div className="section-label" style={{ marginBottom: '6px' }}>Task Management</div>
          <h2 className="font-serif" style={{ fontSize: '32px', fontWeight: 300, color: 'var(--warm-white)', lineHeight: 1.1 }}>
            To-Do <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>List</span>
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ width: 'auto', fontSize: '10px', padding: '4px 8px', fontFamily: 'Space Mono' }}
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
          </select>
          <button className="btn btn-solid" onClick={() => setModal('new')}>+ New Task</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { label: 'Total',   value: todos.length,                        color: 'var(--amber)' },
          { label: 'Pending', value: todos.filter(t => !t.done).length,   color: '#fb7185' },
          { label: 'Done',    value: todos.filter(t => t.done).length,    color: '#4ade80' },
          { label: 'Overdue', value: todos.filter(t => isOverdue(t.dueDate, t.done)).length, color: '#fb7185' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card" style={{ padding: '10px 16px' }}>
            <div className="font-mono" style={{ fontSize: '20px', color, lineHeight: 1 }}>{value}</div>
            <div className="section-label" style={{ marginTop: '3px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
        {TABS.map(tab => {
          const isActive = activeTab === tab
          const FREQ_COL = { all: 'var(--amber)', daily: '#4ade80', weekly: '#60a5fa', monthly: '#c084fc' }
          const col = FREQ_COL[tab]
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '6px 16px', borderRadius: '1px', cursor: 'pointer',
                fontFamily: 'Space Mono', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase',
                border: '1px solid',
                background: isActive ? `${col}18` : 'transparent',
                borderColor: isActive ? `${col}55` : 'var(--border)',
                color: isActive ? col : 'var(--muted)',
                transition: 'all 0.2s',
              }}
            >
              {tab}
              <span style={{ marginLeft: '5px', opacity: 0.6 }}>
                ({tabCounts[tab]?.pending ?? 0})
              </span>
            </button>
          )
        })}
      </div>

      {/* Pending tasks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
        {pending.length === 0 ? (
          <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
            <div className="font-serif" style={{ fontSize: '18px', fontStyle: 'italic', color: 'var(--muted)', marginBottom: '6px' }}>
              All clear ✦
            </div>
            <div style={{ fontSize: '11px', color: 'var(--muted)' }}>No pending tasks in this view.</div>
          </div>
        ) : pending.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onEdit={(t) => setModal(t)}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Completed toggle */}
      {done.length > 0 && (
        <>
          <button
            onClick={() => setShowDone(v => !v)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '8px',
              color: 'var(--muted)', fontSize: '11px', fontFamily: 'Space Mono',
              letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '10px',
              padding: 0,
            }}
          >
            <span style={{ transform: showDone ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform 0.2s', display: 'inline-block' }}>▸</span>
            Completed ({done.length})
          </button>
          {showDone && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {done.map(todo => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={onToggle}
                  onEdit={(t) => setModal(t)}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {modal && (
        <TodoModal
          todo={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </section>
  )
}
