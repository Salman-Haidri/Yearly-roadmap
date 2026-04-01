import { useState, useRef, useEffect } from 'react'
import { createTools } from '../agent/createTools'
import { createDashboardAgent } from '../agent/agent'

function ToolBadge({ name, done }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '3px 8px', borderRadius: '2px', fontSize: '10px',
      fontFamily: 'Space Mono, monospace',
      background: done ? 'rgba(74,222,128,0.08)' : 'rgba(200,145,58,0.08)',
      border: `1px solid ${done ? 'rgba(74,222,128,0.2)' : 'rgba(200,145,58,0.2)'}`,
      color: done ? '#4ade80' : 'var(--amber)',
      marginBottom: '4px',
    }}>
      <span style={{ opacity: 0.6 }}>{done ? '✓' : '◌'}</span>
      {name.replace(/_/g, ' ')}
    </div>
  )
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      gap: '8px',
      marginBottom: '12px',
      alignItems: 'flex-start',
    }}>
      <div style={{
        width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
        background: isUser ? 'rgba(200,145,58,0.15)' : 'rgba(0,229,255,0.1)',
        border: `1px solid ${isUser ? 'rgba(200,145,58,0.3)' : 'rgba(0,229,255,0.2)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '10px',
      }}>
        {isUser ? '◈' : '◆'}
      </div>
      <div style={{ maxWidth: '85%' }}>
        {msg.tools && msg.tools.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
            {msg.tools.map((t, i) => <ToolBadge key={i} name={t.name} done={t.done} />)}
          </div>
        )}
        {msg.content && (
          <div style={{
            background: isUser ? 'rgba(200,145,58,0.07)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${isUser ? 'rgba(200,145,58,0.15)' : 'rgba(255,255,255,0.06)'}`,
            borderRadius: '4px',
            padding: '10px 12px',
            fontSize: '13px',
            color: 'var(--warm-white)',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
          }}>
            {msg.content}
            {msg.streaming && <span style={{ color: 'var(--amber)', marginLeft: '2px', animation: 'pulse 1s step-end infinite' }}>▋</span>}
          </div>
        )}
      </div>
    </div>
  )
}

export default function AgentChat({ storeRef }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef(null)
  const agentRef = useRef(null)
  const toolsRef = useRef(null)

  useEffect(() => {
    toolsRef.current = createTools(storeRef)
    agentRef.current = createDashboardAgent(toolsRef.current)
  }, [storeRef])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setLoading(true)

    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])

    // Build history for agent (user + assistant messages only)
    const history = [...messages, userMsg].map(m => ({
      role: m.role,
      content: m.content,
    }))

    // Add a streaming assistant message placeholder
    const assistantId = Date.now()
    setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '', tools: [], streaming: true }])

    try {
      const stream = agentRef.current.streamEvents(
        { messages: history },
        { version: 'v2' }
      )

      for await (const event of stream) {
        if (event.event === 'on_chat_model_stream') {
          const chunk = event.data?.chunk
          const token = chunk?.content
          if (typeof token === 'string' && token) {
            setMessages(prev => prev.map(m =>
              m.id === assistantId ? { ...m, content: m.content + token } : m
            ))
          }
        }

        if (event.event === 'on_tool_start') {
          const toolName = event.name
          setMessages(prev => prev.map(m =>
            m.id === assistantId
              ? { ...m, tools: [...(m.tools || []), { name: toolName, done: false }] }
              : m
          ))
        }

        if (event.event === 'on_tool_end') {
          const toolName = event.name
          setMessages(prev => prev.map(m =>
            m.id === assistantId
              ? { ...m, tools: (m.tools || []).map(t => t.name === toolName && !t.done ? { ...t, done: true } : t) }
              : m
          ))
        }
      }
    } catch (err) {
      console.error('Agent error:', err)
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: `Error: ${err.message}`, streaming: false }
          : m
      ))
    } finally {
      setMessages(prev => prev.map(m =>
        m.id === assistantId ? { ...m, streaming: false } : m
      ))
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: '28px', right: '28px', zIndex: 200,
          width: '48px', height: '48px', borderRadius: '50%',
          background: open ? 'rgba(200,145,58,0.15)' : 'rgba(8,6,4,0.9)',
          border: '1px solid rgba(200,145,58,0.35)',
          color: 'var(--amber)',
          fontSize: '18px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 4px 24px rgba(200,145,58,0.12)',
          transition: 'all 0.2s',
        }}
        title="AI Assistant"
      >
        {open ? '✕' : '◆'}
      </button>

      {/* Chat panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: '88px', right: '28px', zIndex: 200,
          width: '380px', height: '520px',
          background: 'rgba(10,8,5,0.95)',
          border: '1px solid rgba(200,145,58,0.15)',
          borderRadius: '6px',
          backdropFilter: 'blur(24px)',
          boxShadow: '0 8px 48px rgba(0,0,0,0.6)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            padding: '12px 16px',
            borderBottom: '1px solid rgba(200,145,58,0.1)',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <div className="pulse-dot" />
            <span className="font-serif" style={{ fontSize: '14px', color: 'var(--amber)' }}>Dashboard Assistant</span>
            <span className="section-label" style={{ marginLeft: 'auto' }}>AI · claude-opus-4-6</span>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column' }}
          >
            {messages.length === 0 && (
              <div style={{ margin: 'auto', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', marginBottom: '10px' }}>◆</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.7 }}>
                  Ask me to create, update, or delete<br />
                  projects, todos, habits, travel, and more.
                </div>
              </div>
            )}
            {messages.map((msg, i) => <Message key={msg.id || i} msg={msg} />)}
          </div>

          {/* Input */}
          <div style={{
            padding: '12px',
            borderTop: '1px solid rgba(200,145,58,0.1)',
            display: 'flex', gap: '8px',
          }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Add a project, update a todo, create a habit..."
              disabled={loading}
              rows={2}
              style={{
                flex: 1, background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(200,145,58,0.15)',
                borderRadius: '3px',
                color: 'var(--warm-white)',
                fontSize: '12px',
                padding: '8px 10px',
                fontFamily: 'Space Grotesk, sans-serif',
                resize: 'none',
                outline: 'none',
                lineHeight: 1.5,
              }}
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              style={{
                padding: '0 14px',
                background: loading ? 'transparent' : 'rgba(200,145,58,0.12)',
                border: '1px solid rgba(200,145,58,0.25)',
                borderRadius: '3px',
                color: loading ? 'var(--muted)' : 'var(--amber)',
                fontSize: '14px', cursor: loading ? 'default' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Space Mono, monospace',
              }}
            >
              {loading ? '◌' : '→'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
