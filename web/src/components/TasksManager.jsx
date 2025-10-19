import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, CheckSquare, Square, Calendar, Filter } from 'lucide-react'
import './TasksManager.css'

const TasksManager = ({ userId }) => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [filter, setFilter] = useState('all') // all, completed, pending
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    completed: false
  })

  useEffect(() => {
    fetchTasks()
  }, [userId])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:3000/api/tasks/list', {
        headers: {
          'user-id': userId
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('Fetched tasks:', data)
      setTasks(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
    } catch (error) {
      console.error('Error fetching tasks:', error)
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingTask 
        ? `http://localhost:3000/api/tasks/update/${editingTask.id}`
        : 'http://localhost:3000/api/tasks/add'
      
      const method = editingTask ? 'PUT' : 'POST'
      
      console.log('Submitting task:', formData)
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('Task saved:', result)
      
      await fetchTasks()
      resetForm()
      setShowModal(false)
    } catch (error) {
      console.error('Error saving task:', error)
      alert('Error saving task. Please try again.')
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setFormData({
      title: task.title,
      description: task.description,
      completed: task.completed
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        console.log('Deleting task:', id)
        
        const response = await fetch(`http://localhost:3000/api/tasks/delete/${id}`, {
          method: 'DELETE',
          headers: {
            'user-id': userId
          }
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()
        console.log('Task deleted:', result)
        
        await fetchTasks()
      } catch (error) {
        console.error('Error deleting task:', error)
        alert('Error deleting task. Please try again.')
      }
    }
  }

  const handleToggleComplete = async (task) => {
    try {
      console.log('Toggling task completion:', task.id, !task.completed)
      
      const response = await fetch(`http://localhost:3000/api/tasks/update/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId
        },
        body: JSON.stringify({
          ...task,
          completed: !task.completed
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('Task updated:', result)
      
      await fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
      alert('Error updating task. Please try again.')
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      completed: false
    })
    setEditingTask(null)
  }

  const handleModalClose = () => {
    setShowModal(false)
    resetForm()
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed
    if (filter === 'pending') return !task.completed
    return true
  })

  const completedCount = tasks.filter(task => task.completed).length
  const totalCount = tasks.length
  const completionRate = totalCount > 0 ? (completedCount / totalCount * 100).toFixed(1) : 0

  if (loading) {
    return (
      <div className="tasks-loading">
        <div className="loading-spinner"></div>
        <p>Loading tasks...</p>
      </div>
    )
  }

  return (
    <div className="tasks-manager">
      <div className="tasks-header">
        <h1>Tasks Manager</h1>
        <button 
          className="add-button"
          onClick={() => setShowModal(true)}
        >
          <Plus className="button-icon" />
          New Task
        </button>
      </div>

      <div className="tasks-summary">
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-stat">
              <span className="stat-number">{completedCount}</span>
              <span className="stat-label">Completed</span>
            </div>
            <div className="summary-stat">
              <span className="stat-number">{totalCount - completedCount}</span>
              <span className="stat-label">Pending</span>
            </div>
            <div className="summary-stat">
              <span className="stat-number">{completionRate}%</span>
              <span className="stat-label">Progress</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tasks-controls">
        <div className="filter-buttons">
          <button 
            className={`filter-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({totalCount})
          </button>
          <button 
            className={`filter-button ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending ({totalCount - completedCount})
          </button>
          <button 
            className={`filter-button ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed ({completedCount})
          </button>
        </div>
      </div>

      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <CheckSquare className="empty-icon" />
            <p>{filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}</p>
            {filter === 'all' && (
              <button 
                className="add-button"
                onClick={() => setShowModal(true)}
              >
                Create Your First Task
              </button>
            )}
          </div>
        ) : (
          <div className="tasks-grid">
            {filteredTasks.map((task) => (
              <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                <div className="task-header">
                  <button 
                    className="complete-button"
                    onClick={() => handleToggleComplete(task)}
                  >
                    {task.completed ? <CheckSquare className="check-icon" /> : <Square className="check-icon" />}
                  </button>
                  <h3 className="task-title">{task.title}</h3>
                  <div className="task-actions">
                    <button 
                      className="action-button edit"
                      onClick={() => handleEdit(task)}
                    >
                      <Edit />
                    </button>
                    <button 
                      className="action-button delete"
                      onClick={() => handleDelete(task.id)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
                {task.description && (
                  <div className="task-description">
                    <p>{task.description}</p>
                  </div>
                )}
                <div className="task-footer">
                  <div className="task-date">
                    <Calendar className="date-icon" />
                    {new Date(task.createdAt).toLocaleDateString()}
                  </div>
                  {task.completed && (
                    <div className="completed-badge">
                      Completed
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleModalClose}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingTask ? 'Edit Task' : 'New Task'}</h3>
              <button className="modal-close" onClick={handleModalClose}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter task title..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description (Optional)</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter task description..."
                  rows="4"
                />
              </div>

              {editingTask && (
                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="completed"
                      checked={formData.completed}
                      onChange={handleInputChange}
                    />
                    <span className="checkbox-text">Mark as completed</span>
                  </label>
                </div>
              )}

              <div className="form-actions">
                <button type="button" onClick={handleModalClose} className="cancel-button">
                  Cancel
                </button>
                <button type="submit" className="submit-button">
                  {editingTask ? 'Update' : 'Create'} Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default TasksManager
