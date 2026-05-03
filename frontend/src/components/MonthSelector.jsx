function MonthSelector({ value, onChange }) {
  const months = []
  const now = new Date()
  for (let i = 0; i < 24; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleString('default', { month: 'long', year: 'numeric' })
    months.push({ val, label })
  }

  return (
    <div className="month-selector">
      <label htmlFor="month-select">Month</label>
      <select
        id="month-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {months.map((m) => (
          <option key={m.val} value={m.val}>
            {m.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default MonthSelector
