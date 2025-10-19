import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import FinanceTracker from './components/FinanceTracker'
import NotesManager from './components/NotesManager'
import TasksManager from './components/TasksManager'
import Navbar from './components/Navbar'
import ErrorBoundary from './components/ErrorBoundary'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userId, setUserId] = useState(null)

  useEffect(() => {
    // Check if user is already logged in
    const savedUserId = localStorage.getItem('userId')
    if (savedUserId) {
      setUserId(savedUserId)
      setIsAuthenticated(true)
    }
  }, [])

  const handleLogin = (userId) => {
    setUserId(userId)
    setIsAuthenticated(true)
    localStorage.setItem('userId', userId)
  }

  const handleLogout = () => {
    setUserId(null)
    setIsAuthenticated(false)
    localStorage.removeItem('userId')
  }

  if (!isAuthenticated) {
    return (
      <ErrorBoundary>
        <Login onLogin={handleLogin} />
      </ErrorBoundary>
    )
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="app">
          <Navbar onLogout={handleLogout} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard userId={userId} />} />
              <Route path="/finance" element={<FinanceTracker userId={userId} />} />
              <Route path="/notes" element={<NotesManager userId={userId} />} />
              <Route path="/tasks" element={<TasksManager userId={userId} />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  )
}

export default App