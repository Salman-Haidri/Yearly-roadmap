import { useState, useRef, useEffect } from 'react'
import { useStore } from './hooks/useStore'
import Header from './components/Header'
import Overview from './components/Overview'
import QuarterlyFocus from './components/QuarterlyFocus'
import ProjectsBoard from './components/ProjectsBoard'
import HabitTracker from './components/HabitTracker'
import FinancialGoals from './components/FinancialGoals'
import HealthTracker from './components/HealthTracker'
import TravelPlanning from './components/TravelPlanning'
import ReflectionSection from './components/ReflectionSection'
import TodoList from './components/TodoList'
import AgentChat from './components/AgentChat'
import './index.css'

const SECTIONS = ['overview', 'quarterly', 'projects', 'habits', 'finance', 'health', 'travel', 'reflect']

export default function App() {
  const [activeSection, setActiveSection] = useState('overview')
  const store = useStore()
  const storeRef = useRef(store)
  useEffect(() => { storeRef.current = store }, [store])

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <Overview
            quarters={store.quarters}
            projects={store.projects}
            habits={store.habits}
            habitLog={store.habitLog}
            finance={store.finance}
            todos={store.todos}
            onToggleTodo={store.toggleTodo}
            onNav={setActiveSection}
          />
        )
      case 'quarterly':
        return (
          <QuarterlyFocus
            quarters={store.quarters}
            projects={store.projects}
            onUpdate={store.updateQuarter}
            onTogglePriority={store.toggleQuarterPriority}
            onUpdateProject={store.updateProject}
          />
        )
      case 'projects':
        return (
          <ProjectsBoard
            projects={store.projects}
            onAdd={store.addProject}
            onUpdate={store.updateProject}
            onDelete={store.deleteProject}
          />
        )
      case 'habits':
        return (
          <HabitTracker
            habits={store.habits}
            habitLog={store.habitLog}
            toggleHabit={store.toggleHabit}
          />
        )
      case 'finance':
        return <FinancialGoals finance={store.finance} />
      case 'health':
        return <HealthTracker health={store.health} />
      case 'travel':
        return (
          <TravelPlanning
            travel={store.travel}
            onAdd={store.addTravel}
            onStatusChange={store.updateTravelStatus}
          />
        )
      case 'reflect':
        return (
          <ReflectionSection
            reflections={store.reflections}
            onAdd={store.addReflection}
          />
        )
      case 'todos':
        return (
          <TodoList
            todos={store.todos}
            onAdd={store.addTodo}
            onToggle={store.toggleTodo}
            onUpdate={store.updateTodo}
            onDelete={store.deleteTodo}
          />
        )
      default:
        return null
    }
  }

  return (
    <>
      {/* Atmospheric background */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />
      <div className="vignette" />

      {/* App shell */}
      <div style={{ position: 'relative', zIndex: 2, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Header activeSection={activeSection} onNav={setActiveSection} />
        <AgentChat storeRef={storeRef} />

        <main style={{ flex: 1, padding: '36px 32px 60px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
          {/* Section transition wrapper */}
          <div key={activeSection} style={{ animation: 'fadeIn 0.3s ease' }}>
            {renderSection()}
          </div>
        </main>

        {/* Footer */}
        <footer style={{
          borderTop: '1px solid var(--border)',
          padding: '16px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative', zIndex: 2,
        }}>
          <span className="section-label">{new Date().getFullYear()} Year Roadmap</span>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <div className="pulse-dot" />
            <span className="section-label">Data stored locally</span>
          </div>
        </footer>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  )
}
