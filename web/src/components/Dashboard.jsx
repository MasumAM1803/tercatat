import { useState, useEffect } from 'react'
import { DollarSign, CheckSquare, StickyNote, TrendingUp, TrendingDown } from 'lucide-react'
import './Dashboard.css'

const Dashboard = ({ userId }) => {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSummary()
  }, [userId])

  const fetchSummary = async () => {
    try {
      setLoading(true)
      
      // Add timeout to prevent hanging requests
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout
      
      const response = await fetch('http://localhost:3000/api/dashboard/summary', {
        headers: {
          'user-id': userId
        },
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      setSummary(data)
    } catch (error) {
      console.error('Error fetching summary:', error)
      
      // Check if it's a network error (backend not running)
      if (error.name === 'AbortError' || error.message.includes('fetch')) {
        console.log('Backend server appears to be offline. Using default data.')
      }
      
      // Set default summary data on error
      setSummary({
        finance: {
          totalIncome: 0,
          totalExpense: 0,
          netAmount: 0,
          todayRecords: 0
        },
        tasks: {
          completed: 0,
          total: 0,
          completionRate: 0
        },
        notes: {
          total: 0,
          recent: []
        }
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="dashboard-error">
        <p>Unable to load dashboard data</p>
        <button onClick={fetchSummary} className="retry-button">
          Try Again
        </button>
      </div>
    )
  }

  // Provide default values to prevent undefined errors
  const financeData = summary.finance || {
    totalIncome: 0,
    totalExpense: 0,
    netAmount: 0,
    todayRecords: 0
  }

  const tasksData = summary.tasks || {
    completed: 0,
    total: 0,
    completionRate: 0
  }

  const notesData = summary.notes || {
    total: 0,
    recent: []
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's your daily summary.</p>
      </div>

      <div className="dashboard-grid">
        {/* Finance Summary */}
        <div className="summary-card finance-card">
          <div className="card-header">
            <DollarSign className="card-icon" />
            <h3>Today's Finance</h3>
          </div>
          <div className="card-content">
            <div className="finance-stats">
              <div className="stat-item income">
                <TrendingUp className="stat-icon" />
                <div>
                  <span className="stat-label">Income</span>
                  <span className="stat-value">${financeData.totalIncome.toFixed(2)}</span>
                </div>
              </div>
              <div className="stat-item expense">
                <TrendingDown className="stat-icon" />
                <div>
                  <span className="stat-label">Expenses</span>
                  <span className="stat-value">${financeData.totalExpense.toFixed(2)}</span>
                </div>
              </div>
              <div className="stat-item net">
                <div>
                  <span className="stat-label">Net Amount</span>
                  <span className={`stat-value ${financeData.netAmount >= 0 ? 'positive' : 'negative'}`}>
                    ${financeData.netAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <div className="finance-meta">
              <span>{financeData.todayRecords} transactions today</span>
            </div>
          </div>
        </div>

        {/* Tasks Summary */}
        <div className="summary-card tasks-card">
          <div className="card-header">
            <CheckSquare className="card-icon" />
            <h3>Tasks Progress</h3>
          </div>
          <div className="card-content">
            <div className="tasks-progress-container">
              <div className="progress-section">
                <div 
                  className="progress-circle"
                  style={{ '--progress': tasksData.completionRate }}
                >
                  <div className="progress-value">
                    {tasksData.completionRate}%
                  </div>
                </div>
                <div className="progress-label">Completion Rate</div>
              </div>
              <div className="tasks-stats">
                <div className="stat-item completed">
                  <div className="stat-icon-wrapper">
                    <CheckSquare className="stat-icon" />
                  </div>
                  <div className="stat-content">
                    <span className="stat-number">{tasksData.completed}</span>
                    <span className="stat-label">Completed</span>
                  </div>
                </div>
                <div className="stat-item total">
                  <div className="stat-icon-wrapper">
                    <div className="stat-icon-placeholder"></div>
                  </div>
                  <div className="stat-content">
                    <span className="stat-number">{tasksData.total}</span>
                    <span className="stat-label">Total</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notes Summary */}
        <div className="summary-card notes-card">
          <div className="card-header">
            <StickyNote className="card-icon" />
            <h3>Recent Notes</h3>
          </div>
          <div className="card-content">
            <div className="notes-count">
              <span className="count-number">{notesData.total}</span>
              <span className="count-label">Total Notes</span>
            </div>
            <div className="recent-notes">
              {notesData.recent.length > 0 ? (
                notesData.recent.map((note, index) => (
                  <div key={index} className="note-item">
                    <h4>{note.title}</h4>
                    <p>{note.content.substring(0, 50)}...</p>
                    <span className="note-date">
                      {new Date(note.date).toLocaleDateString()}
                    </span>
                  </div>
                ))
              ) : (
                <p className="no-notes">No recent notes</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard
