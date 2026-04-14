import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useEditor, EditorContent } from '@tiptap/react'
import { Extension } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Suggestion from '@tiptap/suggestion'

// ── Slash command definitions ────────────────────────────────────────────────
const SLASH_COMMANDS = [
  {
    icon: 'T',
    title: 'Text',
    desc: 'Plain paragraph',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setParagraph().run(),
  },
  {
    icon: 'H1',
    title: 'Heading 1',
    desc: 'Large section title',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run(),
  },
  {
    icon: 'H2',
    title: 'Heading 2',
    desc: 'Medium heading',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run(),
  },
  {
    icon: 'H3',
    title: 'Heading 3',
    desc: 'Subsection heading',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run(),
  },
  {
    icon: '•',
    title: 'Bullet List',
    desc: 'Unordered list',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    icon: '1.',
    title: 'Numbered List',
    desc: 'Ordered list',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    icon: '"',
    title: 'Quote',
    desc: 'Blockquote callout',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    icon: '</>',
    title: 'Code Block',
    desc: 'Code snippet',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    icon: '—',
    title: 'Divider',
    desc: 'Horizontal rule',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
]

// ── Slash menu popup component ───────────────────────────────────────────────
const SlashMenu = forwardRef(({ items, command }, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => setSelectedIndex(0), [items])

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        setSelectedIndex(i => (i + items.length - 1) % items.length)
        return true
      }
      if (event.key === 'ArrowDown') {
        setSelectedIndex(i => (i + 1) % items.length)
        return true
      }
      if (event.key === 'Enter') {
        if (items[selectedIndex]) command(items[selectedIndex])
        return true
      }
      return false
    },
  }))

  if (!items.length) return null

  return (
    <div style={{
      background: 'rgba(10,8,5,0.97)',
      border: '1px solid rgba(200,145,58,0.2)',
      borderRadius: '4px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
      backdropFilter: 'blur(16px)',
      overflow: 'hidden',
      minWidth: '230px',
      padding: '4px',
    }}>
      <div style={{
        padding: '5px 10px 6px',
        fontSize: '9px', fontFamily: 'Space Mono, monospace',
        color: 'rgba(200,145,58,0.5)', letterSpacing: '0.12em',
      }}>
        COMMANDS
      </div>
      {items.map((item, i) => (
        <button
          key={i}
          onClick={() => command(item)}
          onMouseEnter={() => setSelectedIndex(i)}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            width: '100%', padding: '7px 10px',
            background: i === selectedIndex ? 'rgba(200,145,58,0.1)' : 'transparent',
            border: 'none', borderRadius: '2px',
            cursor: 'pointer', textAlign: 'left',
            transition: 'background 0.1s',
          }}
        >
          <span style={{
            width: '30px', height: '30px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: i === selectedIndex ? 'rgba(200,145,58,0.12)' : 'rgba(200,145,58,0.06)',
            border: '1px solid rgba(200,145,58,0.15)',
            borderRadius: '3px',
            fontFamily: 'Space Mono, monospace', fontSize: '8px',
            color: '#c8913a', flexShrink: 0, letterSpacing: 0,
          }}>
            {item.icon}
          </span>
          <div>
            <div style={{ fontSize: '12px', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 500, color: i === selectedIndex ? '#c8913a' : '#ede4d4' }}>
              {item.title}
            </div>
            <div style={{ fontSize: '10px', fontFamily: 'Space Grotesk, sans-serif', color: 'rgba(200,145,58,0.45)', marginTop: '1px' }}>
              {item.desc}
            </div>
          </div>
        </button>
      ))}
    </div>
  )
})
SlashMenu.displayName = 'SlashMenu'

// ── Tiptap slash commands extension ─────────────────────────────────────────
const SlashCommandsExtension = Extension.create({
  name: 'slashCommands',
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: '/',
        items: ({ query }) =>
          SLASH_COMMANDS.filter(c =>
            c.title.toLowerCase().includes(query.toLowerCase()) ||
            c.desc.toLowerCase().includes(query.toLowerCase())
          ),
        command: ({ editor, range, props }) => {
          props.command({ editor, range })
        },
        render: () => {
          let menuInstance = null
          let popupEl = null
          let rootInstance = null

          const position = (clientRect) => {
            if (!popupEl || !clientRect) return
            const rect = typeof clientRect === 'function' ? clientRect() : clientRect
            if (!rect) return
            // Keep menu on screen
            const menuW = 240
            const left = Math.min(rect.left, window.innerWidth - menuW - 16)
            popupEl.style.top = `${rect.bottom + window.scrollY + 6}px`
            popupEl.style.left = `${left + window.scrollX}px`
          }

          return {
            onStart(props) {
              popupEl = document.createElement('div')
              popupEl.style.cssText = 'position:absolute;z-index:9999'
              document.body.appendChild(popupEl)
              position(props.clientRect)
              rootInstance = createRoot(popupEl)
              rootInstance.render(
                <SlashMenu
                  ref={el => { menuInstance = el }}
                  items={props.items}
                  command={props.command}
                />
              )
            },
            onUpdate(props) {
              position(props.clientRect)
              rootInstance?.render(
                <SlashMenu
                  ref={el => { menuInstance = el }}
                  items={props.items}
                  command={props.command}
                />
              )
            },
            onKeyDown(props) {
              if (props.event.key === 'Escape') {
                if (popupEl) popupEl.style.display = 'none'
                return true
              }
              return menuInstance?.onKeyDown(props) ?? false
            },
            onExit() {
              rootInstance?.unmount()
              popupEl?.remove()
              popupEl = null
              rootInstance = null
              menuInstance = null
            },
          }
        },
      }),
    ]
  },
})

// ── Main component ───────────────────────────────────────────────────────────
export default function RichTextEditor({ value, onChange, placeholder }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: placeholder || 'Write something, or type / for formatting options…',
      }),
      SlashCommandsExtension,
    ],
    content: value || '',
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML())
    },
  })

  // Destroy on unmount
  useEffect(() => () => editor?.destroy(), [editor])

  return (
    <div className="tiptap-editor">
      <EditorContent editor={editor} />
    </div>
  )
}
