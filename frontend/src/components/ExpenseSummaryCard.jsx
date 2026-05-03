function ExpenseSummaryCard({ total, month, count }) {
  const [year, monthNum] = month.split('-')
  const monthLabel = new Date(Number(year), Number(monthNum) - 1, 1).toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="summary-card">
      <div className="summary-card-label">Total Expenses</div>
      <div className="summary-card-amount">
        ${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
      <div className="summary-card-subtitle">
        {monthLabel}&nbsp;&bull;&nbsp;{count} transaction{count !== 1 ? 's' : ''}
      </div>
    </div>
  )
}

export default ExpenseSummaryCard
