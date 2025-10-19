import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, DollarSign, TrendingUp, TrendingDown, Calendar } from 'lucide-react'
import './FinanceTracker.css'

const FinanceTracker = ({ userId }) => {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: '',
    note: '',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchTransactions()
  }, [userId])

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:3000/api/finance/list', {
        headers: {
          'user-id': userId
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('Fetched transactions:', data)
      setTransactions(data.sort((a, b) => new Date(b.date) - new Date(a.date)))
    } catch (error) {
      console.error('Error fetching transactions:', error)
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingTransaction 
        ? `http://localhost:3000/api/finance/update/${editingTransaction.id}`
        : 'http://localhost:3000/api/finance/add'
      
      const method = editingTransaction ? 'PUT' : 'POST'
      
      console.log('Submitting transaction:', formData)
      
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
      console.log('Transaction saved:', result)
      
      await fetchTransactions()
      resetForm()
      setShowModal(false)
    } catch (error) {
      console.error('Error saving transaction:', error)
      alert('Error saving transaction. Please try again.')
    }
  }

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction)
    setFormData({
      type: transaction.type,
      amount: transaction.amount.toString(),
      category: transaction.category,
      note: transaction.note,
      date: transaction.date.split('T')[0]
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        console.log('Deleting transaction:', id)
        
        const response = await fetch(`http://localhost:3000/api/finance/delete/${id}`, {
          method: 'DELETE',
          headers: {
            'user-id': userId
          }
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()
        console.log('Transaction deleted:', result)
        
        await fetchTransactions()
      } catch (error) {
        console.error('Error deleting transaction:', error)
        alert('Error deleting transaction. Please try again.')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      type: 'expense',
      amount: '',
      category: '',
      note: '',
      date: new Date().toISOString().split('T')[0]
    })
    setEditingTransaction(null)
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

  const categories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Education',
    'Travel',
    'Other'
  ]

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

  if (loading) {
    return (
      <div className="finance-loading">
        <div className="loading-spinner"></div>
        <p>Loading transactions...</p>
      </div>
    )
  }

  return (
    <div className="finance-tracker">
      <div className="finance-header">
        <h1>Finance Tracker</h1>
        <button 
          className="add-button"
          onClick={() => setShowModal(true)}
        >
          <Plus className="button-icon" />
          Add Transaction
        </button>
      </div>

      <div className="finance-summary">
        <div className="summary-card income">
          <TrendingUp className="summary-icon" />
          <div>
            <span className="summary-label">Total Income</span>
            <span className="summary-value">${totalIncome.toFixed(2)}</span>
          </div>
        </div>
        <div className="summary-card expense">
          <TrendingDown className="summary-icon" />
          <div>
            <span className="summary-label">Total Expenses</span>
            <span className="summary-value">${totalExpense.toFixed(2)}</span>
          </div>
        </div>
        <div className="summary-card net">
          <DollarSign className="summary-icon" />
          <div>
            <span className="summary-label">Net Amount</span>
            <span className={`summary-value ${totalIncome - totalExpense >= 0 ? 'positive' : 'negative'}`}>
              ${(totalIncome - totalExpense).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="transactions-list">
        <h2>Recent Transactions</h2>
        {transactions.length === 0 ? (
          <div className="empty-state">
            <DollarSign className="empty-icon" />
            <p>No transactions yet</p>
            <button 
              className="add-button"
              onClick={() => setShowModal(true)}
            >
              Add Your First Transaction
            </button>
          </div>
        ) : (
          <div className="transactions-grid">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="transaction-card">
                <div className="transaction-header">
                  <div className={`transaction-type ${transaction.type}`}>
                    {transaction.type === 'income' ? <TrendingUp /> : <TrendingDown />}
                  </div>
                  <div className="transaction-actions">
                    <button 
                      className="action-button edit"
                      onClick={() => handleEdit(transaction)}
                    >
                      <Edit />
                    </button>
                    <button 
                      className="action-button delete"
                      onClick={() => handleDelete(transaction.id)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
                <div className="transaction-content">
                  <div className="transaction-amount">
                    ${parseFloat(transaction.amount).toFixed(2)}
                  </div>
                  <div className="transaction-category">
                    {transaction.category}
                  </div>
                  {transaction.note && (
                    <div className="transaction-note">
                      {transaction.note}
                    </div>
                  )}
                  <div className="transaction-date">
                    <Calendar className="date-icon" />
                    {new Date(transaction.date).toLocaleDateString()}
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
              <h3>{editingTransaction ? 'Edit Transaction' : 'Add Transaction'}</h3>
              <button className="modal-close" onClick={handleModalClose}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Type</label>
                <div className="type-buttons">
                  <button
                    type="button"
                    className={`type-button ${formData.type === 'income' ? 'active' : ''}`}
                    onClick={() => setFormData({...formData, type: 'income'})}
                  >
                    <TrendingUp />
                    Income
                  </button>
                  <button
                    type="button"
                    className={`type-button ${formData.type === 'expense' ? 'active' : ''}`}
                    onClick={() => setFormData({...formData, type: 'expense'})}
                  >
                    <TrendingDown />
                    Expense
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="amount">Amount</label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="note">Note (Optional)</label>
                <textarea
                  id="note"
                  name="note"
                  value={formData.note}
                  onChange={handleInputChange}
                  placeholder="Add a note..."
                  rows="3"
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
                  {editingTransaction ? 'Update' : 'Add'} Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default FinanceTracker
