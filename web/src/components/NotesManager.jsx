import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, StickyNote, Calendar, Search } from 'lucide-react'
import './NotesManager.css'

const NotesManager = ({ userId }) => {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchNotes()
  }, [userId])

  const fetchNotes = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:3000/api/notes/list', {
        headers: {
          'user-id': userId
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('Fetched notes:', data)
      setNotes(data.sort((a, b) => new Date(b.date) - new Date(a.date)))
    } catch (error) {
      console.error('Error fetching notes:', error)
      setNotes([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingNote 
        ? `http://localhost:3000/api/notes/update/${editingNote.id}`
        : 'http://localhost:3000/api/notes/add'
      
      const method = editingNote ? 'PUT' : 'POST'
      
      console.log('Submitting note:', formData)
      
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
      console.log('Note saved:', result)
      
      await fetchNotes()
      resetForm()
      setShowModal(false)
    } catch (error) {
      console.error('Error saving note:', error)
      alert('Error saving note. Please try again.')
    }
  }

  const handleEdit = (note) => {
    setEditingNote(note)
    setFormData({
      title: note.title,
      content: note.content,
      date: note.date.split('T')[0]
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        console.log('Deleting note:', id)
        
        const response = await fetch(`http://localhost:3000/api/notes/delete/${id}`, {
          method: 'DELETE',
          headers: {
            'user-id': userId
          }
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()
        console.log('Note deleted:', result)
        
        await fetchNotes()
      } catch (error) {
        console.error('Error deleting note:', error)
        alert('Error deleting note. Please try again.')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      date: new Date().toISOString().split('T')[0]
    })
    setEditingNote(null)
  }

  const handleModalClose = () => {
    setShowModal(false)
    resetForm()
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="notes-loading">
        <div className="loading-spinner"></div>
        <p>Loading notes...</p>
      </div>
    )
  }

  return (
    <div className="notes-manager">
      <div className="notes-header">
        <h1>Notes Manager</h1>
        <button 
          className="add-button"
          onClick={() => setShowModal(true)}
        >
          <Plus className="button-icon" />
          New Note
        </button>
      </div>

      <div className="notes-controls">
        <div className="search-box">
          <Search className="search-icon" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="notes-count">
          {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="notes-list">
        {filteredNotes.length === 0 ? (
          <div className="empty-state">
            <StickyNote className="empty-icon" />
            <p>{searchTerm ? 'No notes match your search' : 'No notes yet'}</p>
            {!searchTerm && (
              <button 
                className="add-button"
                onClick={() => setShowModal(true)}
              >
                Create Your First Note
              </button>
            )}
          </div>
        ) : (
          <div className="notes-grid">
            {filteredNotes.map((note) => (
              <div key={note.id} className="note-card">
                <div className="note-header">
                  <h3 className="note-title">{note.title}</h3>
                  <div className="note-actions">
                    <button 
                      className="action-button edit"
                      onClick={() => handleEdit(note)}
                    >
                      <Edit />
                    </button>
                    <button 
                      className="action-button delete"
                      onClick={() => handleDelete(note.id)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
                <div className="note-content">
                  <p>{note.content}</p>
                </div>
                <div className="note-footer">
                  <div className="note-date">
                    <Calendar className="date-icon" />
                    {new Date(note.date).toLocaleDateString()}
                  </div>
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
              <h3>{editingNote ? 'Edit Note' : 'New Note'}</h3>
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
                  placeholder="Enter note title..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="content">Content</label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  placeholder="Write your note here..."
                  rows="8"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={handleModalClose} className="cancel-button">
                  Cancel
                </button>
                <button type="submit" className="submit-button">
                  {editingNote ? 'Update' : 'Create'} Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotesManager
