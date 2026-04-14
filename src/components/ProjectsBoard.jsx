import { useState } from 'react'
import RichTextEditor from './RichTextEditor'

// Strip HTML tags for plain-text previews
const stripHtml = (html) => (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

const CATEGORIES = ['all', 'health', 'finance', 'travel', 'career', 'personal']
const STATUSES = ['planned', 'in-progress', 'completed', 'paused']
const PRIORITIES = ['high', 'medium', 'low']

const STATUS_STYLE = {
  'planned':     { color: '#60a5fa', bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.25)' },
  'in-progress': { color: '#e8a94a', bg: 'rgba(232,169,74,0.08)',  border: 'rgba(232,169,74,0.25)' },
  'completed':   { color: '#4ade80', bg: 'rgba(74,222,128,0.08)',  border: 'rgba(74,222,128,0.25)' },
  'paused':      { color: '#6b5f4a', bg: 'rgba(107,95,74,0.08)',   border: 'rgba(107,95,74,0.25)' },
}

const PRIORITY_DOT = { high: '#fb7185', medium: '#fbbf24', low: '#6b5f4a' }

function ProjectModal({ project, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(project || {
    title: '', category: 'career', targetDate: '',
    status: 'planned', notes: '', tags: [], priority: 'medium',
  })
  const [tagInput, setTagInput] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault()
      set('tags', [...(form.tags || []), tagInput.trim().toLowerCase()])
      setTagInput('')
    }
  }
  const removeTag = (i) => set('tags', form.tags.filter((_, idx) => idx !== i))

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-box-wide" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span className="font-serif" style={{ fontSize: '20px', color: 'var(--amber)' }}>
            {project ? 'Edit Project' : 'New Project'}
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '18px' }}>✕</button>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          {/* Left column: fields */}
          <div style={{ flex: '0 0 260px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Title</div>
              <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Project title..." />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <div className="section-label" style={{ marginBottom: '5px' }}>Category</div>
                <select value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORIES.filter(c => c !== 'all').map(c => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <div className="section-label" style={{ marginBottom: '5px' }}>Priority</div>
                <select value={form.priority} onChange={e => set('priority', e.target.value)}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <div className="section-label" style={{ marginBottom: '5px' }}>Status</div>
                <select value={form.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <div className="section-label" style={{ marginBottom: '5px' }}>Target Date</div>
                <input type="date" value={form.targetDate} onChange={e => set('targetDate', e.target.value)} />
              </div>
            </div>
            <div>
              <div className="section-label" style={{ marginBottom: '5px' }}>Tags (press Enter)</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '5px' }}>
                {(form.tags || []).map((tag, i) => (
                  <span key={i} className="tag tag-amber" style={{ cursor: 'pointer' }} onClick={() => removeTag(i)}>
                    {tag} ✕
                  </span>
                ))}
              </div>
              <input
                value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={addTag} placeholder="Add tag..."
              />
            </div>
          </div>

          {/* Right column: rich text notes */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div className="section-label">Notes</div>
              <span style={{ fontSize: '9px', fontFamily: 'Space Mono', color: 'rgba(200,145,58,0.4)', letterSpacing: '0.08em' }}>
                TYPE / FOR COMMANDS
              </span>
            </div>
            <RichTextEditor
              key={project?.id || 'new'}
              value={form.notes}
              onChange={v => set('notes', v)}
              placeholder="Write notes, or type / to add headings, lists, code blocks…"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', justifyContent: 'flex-end' }}>
          {project && (
            <button className="btn btn-ghost btn-sm" onClick={() => { onDelete(project.id); onClose() }}
              style={{ color: '#fb7185', borderColor: 'rgba(251,113,133,0.3)' }}>
              Delete
            </button>
          )}
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-solid" onClick={() => { if (form.title) { onSave(form); onClose() } }}>
            {project ? 'Save Changes' : 'Add Project'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ProjectCard({ project, onClick }) {
  const st = STATUS_STYLE[project.status] || STATUS_STYLE['planned']
  const catClass = `tag-${project.category}`
  const daysLeft = project.targetDate
    ? Math.ceil((new Date(project.targetDate) - new Date()) / 86400000)
    : null

  return (
    <div
      className="glass-card"
      onClick={onClick}
      style={{ padding: '16px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '10px' }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: PRIORITY_DOT[project.priority], flexShrink: 0 }} />
          <div style={{ fontWeight: 500, fontSize: '13px', color: 'var(--warm-white)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {project.title}
          </div>
        </div>
        <span className={`tag ${catClass}`}>{project.category}</span>
      </div>

      {/* Status + date */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '10px', padding: '2px 7px', borderRadius: '1px',
          color: st.color, background: st.bg, border: `1px solid ${st.border}`,
          fontFamily: 'Space Mono', letterSpacing: '0.05em', textTransform: 'uppercase',
        }}>
          {project.status}
        </span>
        {daysLeft !== null && (
          <span className="font-mono" style={{ fontSize: '10px', color: daysLeft < 30 ? '#fb7185' : 'var(--muted)' }}>
            {project.status === 'completed' ? '✓ Done' : daysLeft > 0 ? `${daysLeft}d left` : 'Overdue'}
          </span>
        )}
      </div>

      {/* Notes preview */}
      {project.notes && (
        <p style={{ fontSize: '11px', color: 'var(--muted)', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {stripHtml(project.notes)}
        </p>
      )}

      {/* Tags */}
      {project.tags?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {project.tags.slice(0, 3).map((t, i) => (
            <span key={i} className="tag tag-amber">{t}</span>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ProjectsBoard({ projects, onAdd, onUpdate, onDelete }) {
  const [filter, setFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalProject, setModalProject] = useState(null)
  const [showNew, setShowNew] = useState(false)

  const filtered = projects.filter(p => {
    const catOk = filter === 'all' || p.category === filter
    const stOk  = statusFilter === 'all' || p.status === statusFilter
    return catOk && stOk
  })

  const counts = CATEGORIES.slice(1).reduce((acc, cat) => {
    acc[cat] = projects.filter(p => p.category === cat).length
    return acc
  }, {})

  const handleSave = (form) => {
    if (modalProject) onUpdate(modalProject.id, form)
    else onAdd(form)
  }

  return (
    <section style={{ position: 'relative' }}>
      <div className="layer-num">2</div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <div className="section-label" style={{ marginBottom: '6px' }}>Layer 02 — Projects & Goals</div>
          <h2 className="font-serif" style={{ fontSize: '32px', fontWeight: 300, color: 'var(--warm-white)', lineHeight: 1.1 }}>
            The Vision<br />
            <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>Made Visible</span>
          </h2>
        </div>
        <button className="btn btn-solid" onClick={() => { setModalProject(null); setShowNew(true) }}>
          + New Project
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { label: 'Total', count: projects.length, color: 'var(--amber)' },
          { label: 'Active', count: projects.filter(p => p.status === 'in-progress').length, color: '#e8a94a' },
          { label: 'Done', count: projects.filter(p => p.status === 'completed').length, color: '#4ade80' },
          { label: 'Planned', count: projects.filter(p => p.status === 'planned').length, color: '#60a5fa' },
        ].map(({ label, count, color }) => (
          <div key={label} className="glass-card" style={{ padding: '10px 16px', minWidth: '90px' }}>
            <div className="font-mono" style={{ fontSize: '20px', color, lineHeight: 1 }}>{count}</div>
            <div className="section-label" style={{ marginTop: '3px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            style={{
              padding: '3px 10px', fontSize: '10px', fontFamily: 'Space Mono',
              letterSpacing: '0.08em', textTransform: 'uppercase', borderRadius: '1px',
              border: '1px solid',
              background: filter === cat ? 'rgba(200,145,58,0.1)' : 'transparent',
              borderColor: filter === cat ? 'var(--amber-bright)' : 'var(--border)',
              color: filter === cat ? 'var(--amber-bright)' : 'var(--muted)',
              cursor: 'pointer', transition: 'all 0.2s',
            }}
          >
            {cat === 'all' ? `All (${projects.length})` : `${cat} (${counts[cat] || 0})`}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['all', ...STATUSES].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            style={{
              padding: '2px 8px', fontSize: '9px', fontFamily: 'Space Mono',
              letterSpacing: '0.08em', textTransform: 'uppercase', borderRadius: '1px',
              border: '1px solid',
              background: statusFilter === s ? 'rgba(200,145,58,0.06)' : 'transparent',
              borderColor: statusFilter === s ? 'var(--border-bright)' : 'rgba(200,145,58,0.06)',
              color: statusFilter === s ? 'var(--warm-white)' : 'var(--muted)',
              cursor: 'pointer', transition: 'all 0.2s',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
        {filtered.map(p => (
          <ProjectCard key={p.id} project={p} onClick={() => { setModalProject(p); setShowNew(true) }} />
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>
            <div className="font-serif" style={{ fontSize: '18px', fontStyle: 'italic', marginBottom: '8px' }}>No projects found</div>
            <div style={{ fontSize: '12px' }}>Add your first project or adjust the filters.</div>
          </div>
        )}
      </div>

      {showNew && (
        <ProjectModal
          project={modalProject}
          onClose={() => { setShowNew(false); setModalProject(null) }}
          onSave={handleSave}
          onDelete={onDelete}
        />
      )}
    </section>
  )
}
