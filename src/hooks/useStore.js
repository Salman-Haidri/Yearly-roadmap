import { useLocalStorage } from './useLocalStorage'

const YEAR = new Date().getFullYear()

const DEFAULT_QUARTERS = [
  {
    id: 'q1', label: 'Q1', months: 'Jan – Mar',
    theme: 'Build the Foundation',
    priorities: ['Establish daily workout routine', 'Launch portfolio website', 'Read 3 books'],
    progress: 65,
  },
  {
    id: 'q2', label: 'Q2', months: 'Apr – Jun',
    theme: 'Expand & Explore',
    priorities: ['Travel to one new country', 'Complete online course', 'Save $3,000'],
    progress: 20,
  },
  {
    id: 'q3', label: 'Q3', months: 'Jul – Sep',
    theme: 'Accelerate Growth',
    priorities: ['Land a new client', 'Run a 10K race', 'Launch side project'],
    progress: 0,
  },
  {
    id: 'q4', label: 'Q4', months: 'Oct – Dec',
    theme: 'Reflect & Consolidate',
    priorities: ['Year-end review', 'Holiday travel', 'Plan next year roadmap'],
    progress: 0,
  },
]

const DEFAULT_PROJECTS = [
  { id: 'p1', title: 'Portfolio Website', category: 'career', targetDate: `${YEAR}-06-30`, status: 'in-progress', notes: 'Build a stunning portfolio to showcase projects.', tags: ['web', 'design'], priority: 'high' },
  { id: 'p2', title: 'Run a Half Marathon', category: 'health', targetDate: `${YEAR}-09-15`, status: 'in-progress', notes: 'Train 4x per week. Target race in September.', tags: ['running', 'fitness'], priority: 'high' },
  { id: 'p3', title: 'Japan Trip', category: 'travel', targetDate: `${YEAR}-10-01`, status: 'planned', notes: 'Tokyo → Kyoto → Osaka. 14 days.', tags: ['asia', 'solo'], priority: 'medium' },
  { id: 'p4', title: 'Save $10,000', category: 'finance', targetDate: `${YEAR}-12-31`, status: 'in-progress', notes: 'Emergency fund + investments.', tags: ['savings', 'invest'], priority: 'high' },
  { id: 'p5', title: 'Read 12 Books', category: 'personal', targetDate: `${YEAR}-12-31`, status: 'in-progress', notes: 'Currently on book 4. Mix of fiction and non-fiction.', tags: ['reading', 'learning'], priority: 'medium' },
  { id: 'p6', title: 'Learn Spanish B1', category: 'personal', targetDate: `${YEAR}-08-01`, status: 'planned', notes: '30 min Duolingo daily + weekly conversation practice.', tags: ['language', 'learning'], priority: 'low' },
]

const DEFAULT_HABITS = [
  { id: 'h1', name: 'Sleep 8h', icon: '🌙', category: 'health', target: 7, color: 'blue' },
  { id: 'h2', name: 'Workout', icon: '💪', category: 'health', target: 5, color: 'green' },
  { id: 'h3', name: 'Study / Learn', icon: '📚', category: 'personal', target: 5, color: 'purple' },
  { id: 'h4', name: 'Journaling', icon: '✍️', category: 'personal', target: 7, color: 'amber' },
  { id: 'h5', name: 'Work on Project', icon: '⚡', category: 'career', target: 5, color: 'neon' },
  { id: 'h6', name: 'No junk food', icon: '🥗', category: 'health', target: 6, color: 'green' },
]

const DEFAULT_FINANCE = {
  annualTarget: 10000,
  saved: 3800,
  categories: [
    { id: 'f1', name: 'Emergency Fund', target: 5000, saved: 2200, color: 'green' },
    { id: 'f2', name: 'Investments', target: 3000, saved: 1100, color: 'blue' },
    { id: 'f3', name: 'Travel Fund', target: 2000, saved: 500, color: 'amber' },
  ],
  monthly: [
    { month: 'Jan', income: 3200, expenses: 2100, saved: 1100 },
    { month: 'Feb', income: 3200, expenses: 2300, saved: 900 },
    { month: 'Mar', income: 3500, expenses: 2000, saved: 1500 },
    { month: 'Apr', income: 3200, expenses: 2900, saved: 300 },
    { month: 'May', income: 3200, expenses: 2600, saved: 600 },
    { month: 'Jun', income: 0, expenses: 0, saved: 0 },
  ],
}

const DEFAULT_HEALTH = {
  weeklyRunKm: [8, 12, 6, 15, 10, 13, 9],
  stepGoal: 10000,
  steps: [7200, 9800, 11200, 8400, 10500, 12000, 6800],
  workouts: ['Run', 'Gym', 'Rest', 'Run', 'Gym', 'Run', 'Rest'],
  weight: [78, 77.5, 77.8, 77.2, 77.0, 76.8, 76.5],
}

const DEFAULT_TRAVEL = [
  { id: 't1', destination: 'Japan', emoji: '🇯🇵', dates: 'Oct 2025', status: 'planned', budget: 3500, notes: 'Cherry blossom season, ryokan stays', tags: ['solo', 'asia', 'culture'] },
  { id: 't2', destination: 'Portugal', emoji: '🇵🇹', dates: 'Jun 2025', status: 'planned', budget: 1800, notes: 'Lisbon + Porto. Surf lessons.', tags: ['europe', 'surf'] },
  { id: 't3', destination: 'Thailand', emoji: '🇹🇭', dates: 'Jan 2025', status: 'completed', budget: 2200, notes: 'Chiang Mai + islands. Loved it.', tags: ['asia', 'beach'] },
]

const DEFAULT_REFLECTIONS = [
  { id: 'r1', week: 'Week 12', date: '2025-03-24', wins: 'Hit personal best on 5K. Shipped portfolio v1.', challenges: 'Struggled with focus on Tuesday.', lessons: 'Morning runs set the tone for the whole day.', rating: 4 },
  { id: 'r2', week: 'Week 11', date: '2025-03-17', wins: 'Finished book #3. Had a great call with potential client.', challenges: 'Skipped journaling 3 days.', lessons: 'Progress over perfection. Start small.', rating: 3 },
]

// Generate week days for habit tracker (current week Mon-Sun)
export function getCurrentWeekDays() {
  const today = new Date()
  const day = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d.toISOString().split('T')[0]
  })
}

export function useStore() {
  const [quarters, setQuarters] = useLocalStorage('dashboard_quarters', DEFAULT_QUARTERS)
  const [projects, setProjects] = useLocalStorage('dashboard_projects', DEFAULT_PROJECTS)
  const [habits, setHabits] = useLocalStorage('dashboard_habits', DEFAULT_HABITS)
  const [habitLog, setHabitLog] = useLocalStorage('dashboard_habitlog', {})
  const [finance, setFinance] = useLocalStorage('dashboard_finance', DEFAULT_FINANCE)
  const [health] = useLocalStorage('dashboard_health', DEFAULT_HEALTH)
  const [travel, setTravel] = useLocalStorage('dashboard_travel', DEFAULT_TRAVEL)
  const [reflections, setReflections] = useLocalStorage('dashboard_reflections', DEFAULT_REFLECTIONS)

  // Toggle a habit cell: key = "habitId_date"
  const toggleHabit = (habitId, date) => {
    const key = `${habitId}_${date}`
    setHabitLog(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const addProject = (project) => setProjects(prev => [{ ...project, id: `p_${Date.now()}` }, ...prev])
  const updateProject = (id, updates) => setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
  const deleteProject = (id) => setProjects(prev => prev.filter(p => p.id !== id))

  const addReflection = (r) => setReflections(prev => [{ ...r, id: `r_${Date.now()}` }, ...prev])
  const addTravel = (t) => setTravel(prev => [{ ...t, id: `t_${Date.now()}` }, ...prev])
  const updateTravelStatus = (id, status) => setTravel(prev => prev.map(t => t.id === id ? { ...t, status } : t))
  const updateQuarterProgress = (id, progress) => setQuarters(prev => prev.map(q => q.id === id ? { ...q, progress } : q))

  return {
    quarters, projects, habits, habitLog, finance, health, travel, reflections,
    toggleHabit, addProject, updateProject, deleteProject,
    addReflection, addTravel, updateTravelStatus, updateQuarterProgress,
    setFinance,
  }
}
