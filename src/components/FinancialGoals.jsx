const MONTH_BARS_MAX = 1500

function MiniBar({ value, max, color }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flex: 1 }}>
      <div style={{ width: '100%', height: '40px', display: 'flex', alignItems: 'flex-end' }}>
        <div style={{
          width: '100%', height: `${pct}%`, minHeight: value > 0 ? '3px' : '0',
          background: color, borderRadius: '1px 1px 0 0',
          transition: 'height 0.8s cubic-bezier(0.16,1,0.3,1)',
        }} />
      </div>
    </div>
  )
}

export default function FinancialGoals({ finance }) {
  const pct = Math.round((finance.saved / finance.annualTarget) * 100)
  const remaining = finance.annualTarget - finance.saved

  return (
    <section>
      <div className="section-label" style={{ marginBottom: '6px' }}>Finance</div>
      <h2 className="font-serif" style={{ fontSize: '28px', fontWeight: 300, color: 'var(--warm-white)', marginBottom: '20px', lineHeight: 1.1 }}>
        Financial <span style={{ color: 'var(--amber)', fontStyle: 'italic' }}>Milestones</span>
      </h2>

      {/* Annual overview */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '14px' }}>
          <div>
            <div className="section-label" style={{ marginBottom: '4px' }}>Annual Savings Target</div>
            <div className="font-serif" style={{ fontSize: '32px', color: '#fbbf24' }}>
              ${finance.annualTarget.toLocaleString()}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="font-mono" style={{ fontSize: '28px', color: '#4ade80' }}>{pct}%</div>
            <div className="section-label">${finance.saved.toLocaleString()} saved</div>
          </div>
        </div>
        <div className="progress-track" style={{ height: '4px', marginBottom: '8px' }}>
          <div className="progress-fill progress-green" style={{ width: `${pct}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>$0</span>
          <span style={{ fontSize: '11px', color: '#fb7185' }}>${remaining.toLocaleString()} remaining</span>
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>${finance.annualTarget.toLocaleString()}</span>
        </div>
      </div>

      {/* Sub-categories */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px', marginBottom: '20px' }}>
        {finance.categories.map(cat => {
          const p = Math.round((cat.saved / cat.target) * 100)
          const colorMap = { green: '#4ade80', blue: '#60a5fa', amber: 'var(--amber)' }
          const c = colorMap[cat.color] || 'var(--amber)'
          return (
            <div key={cat.id} className="glass-card" style={{ padding: '14px' }}>
              <div style={{ fontSize: '12px', color: 'var(--warm-white)', marginBottom: '8px', fontWeight: 500 }}>{cat.name}</div>
              <div className="font-mono" style={{ fontSize: '18px', color: c, marginBottom: '4px' }}>${cat.saved.toLocaleString()}</div>
              <div className="section-label" style={{ marginBottom: '8px' }}>of ${cat.target.toLocaleString()}</div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${p}%`, background: c }} />
              </div>
              <div style={{ marginTop: '4px', textAlign: 'right' }}>
                <span className="font-mono" style={{ fontSize: '10px', color: c }}>{p}%</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Monthly breakdown */}
      <div className="glass-card" style={{ padding: '20px' }}>
        <div className="section-label" style={{ marginBottom: '16px' }}>Monthly Breakdown</div>
        <div style={{ display: 'flex', gap: '2px', alignItems: 'flex-end' }}>
          {finance.monthly.map((m, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              {/* Stacked bars */}
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1px', alignItems: 'center' }}>
                <MiniBar value={m.expenses} max={MONTH_BARS_MAX} color="rgba(251,113,133,0.4)" />
                <MiniBar value={m.saved} max={MONTH_BARS_MAX} color={m.saved > 0 ? '#4ade80' : 'transparent'} />
              </div>
              <span className="section-label" style={{ fontSize: '8px' }}>{m.month}</span>
              {m.saved > 0 && (
                <span className="font-mono" style={{ fontSize: '8px', color: '#4ade80' }}>+{m.saved}</span>
              )}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <div style={{ width: '8px', height: '8px', background: 'rgba(251,113,133,0.5)', borderRadius: '1px' }} />
            <span style={{ fontSize: '10px', color: 'var(--muted)' }}>Expenses</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <div style={{ width: '8px', height: '8px', background: '#4ade80', borderRadius: '1px' }} />
            <span style={{ fontSize: '10px', color: 'var(--muted)' }}>Saved</span>
          </div>
        </div>
      </div>
    </section>
  )
}
