import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import MonthSelector from './components/MonthSelector'
import ExpenseSummaryCard from './components/ExpenseSummaryCard'
import CategoryBreakdown from './components/CategoryBreakdown'
import ExpenseTable from './components/ExpenseTable'
import AddExpenseForm from './components/AddExpenseForm'
import './App.css'

const API_BASE = 'http://localhost:8000'

function App() {
  const today = new Date()
  const [selectedMonth, setSelectedMonth] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  )
  const [expenses, setExpenses] = useState([])
  const [summary, setSummary] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [expRes, sumRes] = await Promise.all([
        axios.get(`${API_BASE}/api/expenses`, { params: { month: selectedMonth } }),
        axios.get(`${API_BASE}/api/summary`, { params: { month: selectedMonth } }),
      ])
      setExpenses(expRes.data)
      setSummary(sumRes.data)
    } catch {
      setError('Failed to load expenses. Is the backend running at http://localhost:8000?')
    } finally {
      setLoading(false)
    }
  }, [selectedMonth])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleAddExpense = async (expense) => {
    await axios.post(`${API_BASE}/api/expenses`, expense)
    setShowAddForm(false)
    fetchData()
  }

  const totalAmount = expenses.reduce((sum, e) => sum + Number(e.amount), 0)

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-left">
          <h1>Monthly Expense Tracker</h1>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
          + Add Expense
        </button>
      </header>

      <main className="app-main">
        <div className="controls-row">
          <MonthSelector value={selectedMonth} onChange={setSelectedMonth} />
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="loading">
            <span className="loading-spinner" />
            Loading expenses...
          </div>
        ) : (
          <>
            <div className="dashboard-grid">
              <ExpenseSummaryCard
                total={totalAmount}
                month={selectedMonth}
                count={expenses.length}
              />
              <CategoryBreakdown data={summary} />
            </div>
            <ExpenseTable expenses={expenses} />
          </>
        )}
      </main>

      {showAddForm && (
        <AddExpenseForm onSubmit={handleAddExpense} onClose={() => setShowAddForm(false)} />
      )}
    </div>
  )
}

export default App
