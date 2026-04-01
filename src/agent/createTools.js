import { tool } from '@langchain/core/tools'
import { z } from 'zod'

export function createTools(storeRef) {
  const getDashboardState = tool(
    async () => {
      const s = storeRef.current
      return JSON.stringify({
        quarters: s.quarters,
        projects: s.projects,
        habits: s.habits,
        todos: s.todos,
        travel: s.travel,
        reflections: s.reflections,
      }, null, 2)
    },
    {
      name: 'get_dashboard_state',
      description: 'Get the current state of all dashboard data: quarters, projects, habits, todos, travel, reflections.',
      schema: z.object({}),
    }
  )

  const manageQuarter = tool(
    async ({ action, quarterId, theme, priorities }) => {
      const s = storeRef.current
      if (action === 'update') {
        const updates = {}
        if (theme !== undefined) updates.theme = theme
        if (priorities !== undefined) updates.priorities = priorities.map(p =>
          typeof p === 'string' ? { text: p, done: false } : p
        )
        s.updateQuarter(quarterId, updates)
        return `Quarter ${quarterId} updated.`
      }
      if (action === 'add_priority') {
        const q = s.quarters.find(q => q.id === quarterId)
        if (!q) return `Quarter ${quarterId} not found.`
        const newPriorities = [...q.priorities, { text: priorities[0], done: false }]
        s.updateQuarter(quarterId, { priorities: newPriorities })
        return `Priority added to ${quarterId}.`
      }
      if (action === 'remove_priority') {
        const q = s.quarters.find(q => q.id === quarterId)
        if (!q) return `Quarter ${quarterId} not found.`
        const newPriorities = q.priorities.filter((_, i) => i !== priorities[0])
        s.updateQuarter(quarterId, { priorities: newPriorities })
        return `Priority removed from ${quarterId}.`
      }
      return 'Unknown action.'
    },
    {
      name: 'manage_quarter',
      description: 'Update a quarter\'s theme or priorities. Actions: "update" (set theme/priorities), "add_priority" (add one priority string), "remove_priority" (remove by index).',
      schema: z.object({
        action: z.enum(['update', 'add_priority', 'remove_priority']),
        quarterId: z.enum(['q1', 'q2', 'q3', 'q4']).describe('Quarter ID: q1, q2, q3, or q4'),
        theme: z.string().optional().describe('New theme text for the quarter'),
        priorities: z.array(z.any()).optional().describe('For update: array of priority strings or {text,done} objects. For add_priority: array with one string. For remove_priority: array with one index number.'),
      }),
    }
  )

  const manageProject = tool(
    async ({ action, id, title, category, status, priority, targetDate, notes, tags }) => {
      const s = storeRef.current
      if (action === 'create') {
        s.addProject({ title, category: category || 'personal', status: status || 'planned', priority: priority || 'medium', targetDate: targetDate || '', notes: notes || '', tags: tags || [] })
        return `Project "${title}" created.`
      }
      if (action === 'update') {
        const updates = {}
        if (title !== undefined) updates.title = title
        if (category !== undefined) updates.category = category
        if (status !== undefined) updates.status = status
        if (priority !== undefined) updates.priority = priority
        if (targetDate !== undefined) updates.targetDate = targetDate
        if (notes !== undefined) updates.notes = notes
        if (tags !== undefined) updates.tags = tags
        s.updateProject(id, updates)
        return `Project ${id} updated.`
      }
      if (action === 'delete') {
        s.deleteProject(id)
        return `Project ${id} deleted.`
      }
      return 'Unknown action.'
    },
    {
      name: 'manage_project',
      description: 'Create, update, or delete a project. For update/delete, provide the project id from get_dashboard_state.',
      schema: z.object({
        action: z.enum(['create', 'update', 'delete']),
        id: z.string().optional().describe('Project ID (required for update/delete)'),
        title: z.string().optional(),
        category: z.enum(['career', 'health', 'finance', 'travel', 'personal']).optional(),
        status: z.enum(['planned', 'in-progress', 'completed', 'paused']).optional(),
        priority: z.enum(['high', 'medium', 'low']).optional(),
        targetDate: z.string().optional().describe('ISO date string e.g. 2025-12-31'),
        notes: z.string().optional(),
        tags: z.array(z.string()).optional(),
      }),
    }
  )

  const manageTodo = tool(
    async ({ action, id, title, dueDate, priority, frequency, remark, done }) => {
      const s = storeRef.current
      if (action === 'create') {
        s.addTodo({ title, dueDate: dueDate || '', priority: priority || 'medium', frequency: frequency || 'weekly', remark: remark || '', done: false })
        return `Todo "${title}" created.`
      }
      if (action === 'update') {
        const updates = {}
        if (title !== undefined) updates.title = title
        if (dueDate !== undefined) updates.dueDate = dueDate
        if (priority !== undefined) updates.priority = priority
        if (frequency !== undefined) updates.frequency = frequency
        if (remark !== undefined) updates.remark = remark
        if (done !== undefined) updates.done = done
        s.updateTodo(id, updates)
        return `Todo ${id} updated.`
      }
      if (action === 'delete') {
        s.deleteTodo(id)
        return `Todo ${id} deleted.`
      }
      if (action === 'toggle') {
        s.toggleTodo(id)
        return `Todo ${id} toggled.`
      }
      return 'Unknown action.'
    },
    {
      name: 'manage_todo',
      description: 'Create, update, delete, or toggle a to-do item.',
      schema: z.object({
        action: z.enum(['create', 'update', 'delete', 'toggle']),
        id: z.string().optional().describe('Todo ID (required for update/delete/toggle)'),
        title: z.string().optional(),
        dueDate: z.string().optional().describe('ISO date string e.g. 2025-06-15'),
        priority: z.enum(['high', 'medium', 'low']).optional(),
        frequency: z.enum(['daily', 'weekly', 'monthly', 'once']).optional(),
        remark: z.string().optional(),
        done: z.boolean().optional(),
      }),
    }
  )

  const manageHabit = tool(
    async ({ action, id, name, icon, category, target, color }) => {
      const s = storeRef.current
      if (action === 'create') {
        s.addHabit({ name, icon: icon || '✓', category: category || 'personal', target: target || 7, color: color || 'amber' })
        return `Habit "${name}" created.`
      }
      if (action === 'update') {
        const updates = {}
        if (name !== undefined) updates.name = name
        if (icon !== undefined) updates.icon = icon
        if (category !== undefined) updates.category = category
        if (target !== undefined) updates.target = target
        if (color !== undefined) updates.color = color
        s.updateHabit(id, updates)
        return `Habit ${id} updated.`
      }
      if (action === 'delete') {
        s.deleteHabit(id)
        return `Habit ${id} deleted.`
      }
      return 'Unknown action.'
    },
    {
      name: 'manage_habit',
      description: 'Create, update, or delete a habit.',
      schema: z.object({
        action: z.enum(['create', 'update', 'delete']),
        id: z.string().optional().describe('Habit ID (required for update/delete)'),
        name: z.string().optional(),
        icon: z.string().optional().describe('Emoji icon e.g. 💪'),
        category: z.enum(['health', 'personal', 'career']).optional(),
        target: z.number().optional().describe('Days per week target (1-7)'),
        color: z.enum(['blue', 'green', 'purple', 'amber', 'neon']).optional(),
      }),
    }
  )

  const manageTravel = tool(
    async ({ action, id, destination, emoji, dates, status, budget, notes, tags }) => {
      const s = storeRef.current
      if (action === 'create') {
        s.addTravel({ destination, emoji: emoji || '✈️', dates: dates || '', status: status || 'planned', budget: budget || 0, notes: notes || '', tags: tags || [] })
        return `Travel to "${destination}" created.`
      }
      if (action === 'update') {
        const updates = {}
        if (destination !== undefined) updates.destination = destination
        if (emoji !== undefined) updates.emoji = emoji
        if (dates !== undefined) updates.dates = dates
        if (status !== undefined) updates.status = status
        if (budget !== undefined) updates.budget = budget
        if (notes !== undefined) updates.notes = notes
        if (tags !== undefined) updates.tags = tags
        s.updateTravel(id, updates)
        return `Travel ${id} updated.`
      }
      if (action === 'delete') {
        s.deleteTravel(id)
        return `Travel ${id} deleted.`
      }
      return 'Unknown action.'
    },
    {
      name: 'manage_travel',
      description: 'Create, update, or delete a travel plan.',
      schema: z.object({
        action: z.enum(['create', 'update', 'delete']),
        id: z.string().optional().describe('Travel ID (required for update/delete)'),
        destination: z.string().optional(),
        emoji: z.string().optional().describe('Country flag emoji e.g. 🇯🇵'),
        dates: z.string().optional().describe('Date range string e.g. "Oct 2025"'),
        status: z.enum(['planned', 'booked', 'completed']).optional(),
        budget: z.number().optional(),
        notes: z.string().optional(),
        tags: z.array(z.string()).optional(),
      }),
    }
  )

  return [getDashboardState, manageQuarter, manageProject, manageTodo, manageHabit, manageTravel]
}
