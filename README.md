# Year Roadmap Dashboard

A cinematic personal year-planning dashboard built with React and Vite. Track quarterly goals, manage projects, build habits, and plan your year — all in one place. Includes an AI assistant powered by Claude that can create, update, and delete any data via natural language.

Inspired by the visual language of Wong Kar-wai and *Bullet Train* — deep blacks, warm amber, glassmorphism, film grain.

---

## Features

- **Quarterly Focus** — Set themes and priorities per quarter with auto-calculated progress from checkboxes
- **Projects Board** — Cards with category, status, priority, and rich-text notes (Tiptap editor with `/` slash commands)
- **Habit Tracker** — 7-day grid with streak counters and weekly scores
- **To-Do List** — Daily / weekly / monthly views with priority and frequency tags
- **Finance** — Annual savings goals with category breakdowns
- **Health** — Step tracking, workout log, weight trend
- **Travel Planner** — Destination cards with budget and status tracking
- **Reflection** — Weekly review journal with ratings
- **AI Assistant** — Floating chat powered by Claude. Type natural language to manage any data across all sections

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 5 |
| Styling | CSS custom properties, glassmorphism, SVG film grain |
| Fonts | Cormorant Garamond, Space Grotesk, Space Mono |
| Rich Text | Tiptap (ProseMirror-based, with slash commands) |
| AI Agent | LangGraph (`createReactAgent`) + LangChain |
| AI Model | Anthropic Claude (`claude-opus-4-6`) |
| Data | `localStorage` (swappable — see Cloud Database section) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/) (only needed for the AI assistant)

### Installation

```bash
git clone https://github.com/Salman-Haidri/Yearly-roadmap.git
cd Yearly-roadmap
npm install
```

### Environment Variables

```bash
cp .env.example .env
```

Open `.env` and add your Anthropic API key:

```
VITE_ANTHROPIC_API_KEY=your_key_here
```

The app runs without an API key — only the AI chat assistant will be disabled.

### Run

```bash
npm run dev
```

Opens at `http://localhost:8080`

---

## AI Assistant

The floating **◆** button in the bottom-right corner opens the AI chat panel.

It can create, update, and delete data across all sections using natural language:

- *"Add a new project called Learn TypeScript, career category, high priority, due in December"*
- *"Update the Japan travel budget to $4,000 and mark it as booked"*
- *"Create a daily habit called Meditate with a 🧘 icon"*
- *"Delete all completed todos"*
- *"Set Q3 theme to Deep Work Season and add a priority: ship v2"*

The agent reads the current dashboard state first, then calls the appropriate tool. Changes reflect instantly in the UI.

---

## Project Notes Editor

In the Projects tab, the notes field is a WYSIWYG rich-text editor. Type **/** anywhere in the notes to open the command menu:

| Command | Output |
|---|---|
| `/Heading 1` | Large amber heading |
| `/Heading 2` | Medium heading |
| `/Heading 3` | Small heading |
| `/Bullet List` | Unordered list |
| `/Numbered List` | Ordered list |
| `/Quote` | Blockquote |
| `/Code Block` | Monospace code block |
| `/Divider` | Horizontal rule |

Use **↑ ↓** to navigate the menu, **Enter** to select.

---

## Switching to a Cloud Database

By default everything is stored in `localStorage`. To persist data across devices, swap in Supabase (recommended) or Firebase. The `useLocalStorage` hook in `src/hooks/useStore.js` is the only thing that needs to change.

### Option 1: Supabase (PostgreSQL)

**1. Create a project** at [supabase.com](https://supabase.com) and run this SQL in the Supabase editor:

```sql
create table dashboard_data (
  id         uuid primary key default gen_random_uuid(),
  user_id    text not null,
  key        text not null,
  value      jsonb not null,
  updated_at timestamptz default now(),
  unique (user_id, key)
);

alter table dashboard_data enable row level security;

create policy "Users manage their own data"
  on dashboard_data for all
  using (user_id = current_setting('app.user_id', true));
```

**2. Add to `.env`:**

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

**3. Install:**

```bash
npm install @supabase/supabase-js
```

**4. Create `src/lib/supabase.js`:**

```js
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

**5. Create `src/hooks/useSupabaseStorage.js`** — a drop-in replacement for `useLocalStorage`:

```js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const USER_ID = 'local-user' // swap for a real auth UID when you add login

export function useSupabaseStorage(key, defaultValue) {
  const [value, setValue] = useState(defaultValue)

  // Load from Supabase on mount
  useEffect(() => {
    supabase
      .from('dashboard_data')
      .select('value')
      .eq('user_id', USER_ID)
      .eq('key', key)
      .single()
      .then(({ data }) => {
        if (data) setValue(data.value)
      })
  }, [key])

  // Write to Supabase on every update
  const set = async (updater) => {
    const next = typeof updater === 'function' ? updater(value) : updater
    setValue(next)
    await supabase
      .from('dashboard_data')
      .upsert(
        { user_id: USER_ID, key, value: next },
        { onConflict: 'user_id,key' }
      )
  }

  return [value, set]
}
```

**6.** In `src/hooks/useStore.js`, replace the import:

```js
// Before
import { useLocalStorage } from './useLocalStorage'

// After
import { useSupabaseStorage as useLocalStorage } from './useSupabaseStorage'
```

That's it — no other changes needed.

---

### Option 2: Firebase Firestore

**1.** Create a project at [firebase.google.com](https://firebase.google.com) and enable Firestore.

**2. Install:**

```bash
npm install firebase
```

**3. Create `src/lib/firebase.js`:**

```js
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

export const db = getFirestore(initializeApp({
  apiKey:     import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:  import.meta.env.VITE_FIREBASE_PROJECT_ID,
}))
```

**4. Create `src/hooks/useFirestoreStorage.js`** — same interface as `useLocalStorage`:

```js
import { useState, useEffect } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'

const USER_ID = 'local-user'

export function useFirestoreStorage(key, defaultValue) {
  const [value, setValue] = useState(defaultValue)

  useEffect(() => {
    getDoc(doc(db, 'users', USER_ID, 'dashboard', key)).then((snap) => {
      if (snap.exists()) setValue(snap.data().value)
    })
  }, [key])

  const set = async (updater) => {
    const next = typeof updater === 'function' ? updater(value) : updater
    setValue(next)
    await setDoc(doc(db, 'users', USER_ID, 'dashboard', key), { value: next })
  }

  return [value, set]
}
```

**5.** In `useStore.js`, replace the import the same way as in the Supabase example.

---

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

Add `VITE_ANTHROPIC_API_KEY` in the Vercel project settings under **Environment Variables**.

### Netlify

```bash
npm run build
# drag the dist/ folder into netlify.com/drop
```

---

## License

MIT
