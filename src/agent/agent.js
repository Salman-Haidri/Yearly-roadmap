import { createReactAgent } from '@langchain/langgraph/prebuilt'
import { ChatAnthropic } from '@langchain/anthropic'

// API key is loaded from .env — see .env.example for setup instructions
const SYSTEM_PROMPT = `You are a personal dashboard assistant. You help the user manage their year roadmap — quarters, projects, to-dos, habits, and travel plans.

When the user asks you to create, update, or delete something, always call get_dashboard_state first to see current IDs and data, then call the appropriate manage_* tool.

Be concise and friendly. After completing actions, briefly confirm what you did. If the user's request is ambiguous (e.g., "update the Japan project" when there are multiple), ask for clarification before acting.

Today's date: ${new Date().toISOString().split('T')[0]}`

export function createDashboardAgent(tools) {
  const model = new ChatAnthropic({
    model: 'claude-opus-4-6',
    apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  })

  return createReactAgent({
    llm: model,
    tools,
    stateModifier: SYSTEM_PROMPT,
  })
}
