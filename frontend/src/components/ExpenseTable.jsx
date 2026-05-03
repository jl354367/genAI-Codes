import { useState } from 'react'

function SortIcon({ col, sortKey, sortDir }) {
  if (sortKey !== col) return <span className="sort-icon">&#8597;</span>
  return (
    <span className="sort-icon active">{sortDir === 'asc' ? '↑' : '↓'}</span>
  )
}

function categoryClass(cat) {
  return `category-badge category-${cat.toLowerCase().replace(/\s+/g, '-')}`
}

function ExpenseTable({ expenses }) {
  const [sortKey, setSortKey] = useState('date')
  const [sortDir, setSortDir] = useState('desc')

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sorted = [...expenses].sort((a, b) => {
    let aVal = a[sortKey]
    let bVal = b[sortKey]
    if (sortKey === 'amount') {
      aVal = Number(aVal)
      bVal = Number(bVal)
    }
    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  return (
    <div className="expense-table-container">
      <p className="card-title">Transactions</p>
      {expenses.length === 0 ? (
        <div className="empty-state">No expenses found for this month.</div>
      ) : (
        <div className="table-wrapper">
          <table className="expense-table">
            <thead>
              <tr>
                {[
                  { key: 'date', label: 'Date' },
                  { key: 'category', label: 'Category' },
                  { key: 'description', label: 'Description' },
                  { key: 'amount', label: 'Amount' },
                ].map(({ key, label }) => (
                  <th key={key} onClick={() => handleSort(key)}>
                    {label} <SortIcon col={key} sortKey={sortKey} sortDir={sortDir} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((expense, i) => (
                <tr key={i}>
                  <td>{expense.date}</td>
                  <td>
                    <span className={categoryClass(expense.category)}>{expense.category}</span>
                  </td>
                  <td>{expense.description}</td>
                  <td className="td-amount">
                    $
                    {Number(expense.amount).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ExpenseTable
