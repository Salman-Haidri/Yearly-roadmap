// Drop your Indify widget embed URL here once you have it.
// Replace INDIFY_EMBED_URL with your actual link from indify.co
const INDIFY_EMBED_URL = null // e.g. 'https://indify.co/widgets/live/weather/XXXX'

export default function WeatherWidget() {
  if (INDIFY_EMBED_URL) {
    return (
      <div style={{ width: '100%', height: '100%', borderRadius: '2px', overflow: 'hidden' }}>
        <iframe
          src={INDIFY_EMBED_URL}
          style={{ width: '100%', height: '100%', border: 'none' }}
          title="Weather Widget"
          allow="geolocation"
        />
      </div>
    )
  }

  // Placeholder until Indify URL is added
  const now = new Date()
  const hour = now.getHours()
  const isDay = hour >= 6 && hour < 20

  return (
    <div
      className="glass-card"
      style={{
        padding: '20px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, rgba(14,10,6,0.8) 0%, rgba(30,20,10,0.6) 100%)',
        borderColor: 'rgba(200,145,58,0.2)',
      }}
    >
      <div>
        <div className="section-label" style={{ marginBottom: '8px' }}>Weather & Time</div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <div style={{ fontSize: '36px', lineHeight: 1 }}>{isDay ? '🌤' : '🌙'}</div>
          <div>
            <div className="font-serif" style={{ fontSize: '28px', color: 'var(--warm-white)', lineHeight: 1 }}>— °C</div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '4px' }}>Add Indify widget link</div>
          </div>
        </div>
      </div>

      <div>
        <div className="cin-divider" style={{ marginBottom: '10px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => (
            <div key={d} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px' }}>{d}</div>
              <div style={{ fontSize: '14px' }}>{['⛅', '🌧', '☀️', '☀️', '🌤'][i]}</div>
              <div className="font-mono" style={{ fontSize: '9px', color: 'var(--muted)', marginTop: '2px' }}>—</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '10px', textAlign: 'center' }}>
          <span style={{ fontSize: '10px', color: 'var(--amber-dim)', fontFamily: 'Space Mono', letterSpacing: '0.1em' }}>
            → Paste Indify URL in WeatherWidget.jsx
          </span>
        </div>
      </div>
    </div>
  )
}
