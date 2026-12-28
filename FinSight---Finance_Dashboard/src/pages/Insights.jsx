import { useApp } from '../context/AppContext'
import { LockedSection } from '../components/LockOverlay'
import { getInsights, getCategoryTotals, getMonthlyTable, fmt } from '../utils/finance'
import { CATEGORY_COLORS, CATEGORY_EMOJIS } from '../data/transactions'

export default function Insights() {
  const { transactions, role, currencyObj, chartKey } = useApp()
  const isGuest = role === 'guest'
  const ins = getInsights(transactions)
  const catTotals = getCategoryTotals(transactions)
  const monthlyTable = getMonthlyTable(transactions, 6)
  const maxCat = catTotals[0]?.[1] || 1

  const cards = [
    {
      icon: '🏆', label: 'Top Spending Category',
      value: `${CATEGORY_EMOJIS[ins.topCat[0]] || ''} ${ins.topCat[0]}`,
      desc: `Total spent: ${fmt(ins.topCat[1], currencyObj)} across all time.`,
    },
    {
      icon: '📅', label: 'Most Active Day',
      value: ins.topDay,
      desc: `${ins.topDayCount} transactions recorded on this day.`,
    },
    {
      icon: '🔥', label: 'Biggest Expense',
      value: ins.bigExp ? fmt(ins.bigExp.amount, currencyObj) : '—',
      desc: ins.bigExp ? `${ins.bigExp.merchant} — ${ins.bigExp.date}` : '',
    },
    {
      icon: '⬆️', label: 'Biggest Income',
      value: ins.bigInc ? fmt(ins.bigInc.amount, currencyObj) : '—',
      desc: ins.bigInc ? `${ins.bigInc.merchant} — ${ins.bigInc.date}` : '',
    },
    {
      icon: '📉', label: 'Avg Daily Spend',
      value: fmt(ins.avgDaily, currencyObj),
      desc: 'Based on active spending days.',
    },
  ]

  return (
    <div className="page">
      <div className="section-header">
        <div>
          <div className="section-title">Smart <span className="grad">Insights</span></div>
          <div className="section-subtitle">Patterns from your financial data</div>
        </div>
      </div>

      {/* Savings rate — full width */}
      <LockedSection isLocked={isGuest} message="Unlock Insights" targetRole="viewer">
        <div className="card animate-fadeUp" key={`savings-${chartKey}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
            <div>
              <div className="insight-label">💡 Savings Rate</div>
              <div style={{
                fontFamily: 'var(--font-mono)', fontSize: 44, fontWeight: 500, lineHeight: 1,
                background: 'var(--grad-brand)', WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
                {Math.max(0, ins.savingsRate)}%
              </div>
              <div className="insight-desc" style={{ marginTop: 8 }}>
                You save {Math.max(0, ins.savingsRate)}% of your total income of{' '}
                <strong style={{ color: 'var(--accent)' }}>{fmt(ins.totalInc, currencyObj)}</strong>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10 }}>
                <span>Income: <strong style={{ color: 'var(--accent)' }}>{fmt(ins.totalInc, currencyObj)}</strong></span>
                <span>Expenses: <strong style={{ color: 'var(--red)' }}>{fmt(ins.totalExp, currencyObj)}</strong></span>
              </div>
              <div className="progress-bar" style={{ height: 10 }}>
                <div className="progress-fill" style={{ width: `${Math.max(0, Math.min(100, ins.savingsRate))}%` }} />
              </div>
            </div>
          </div>
        </div>
      </LockedSection>

      {/* Insight cards grid */}
      <LockedSection isLocked={isGuest} message="Unlock Insights" targetRole="viewer">
        <div className="grid-3 stagger animate-fadeUp">
          {cards.map((c, i) => (
            <div key={i} className="insight-card">
              <span className="insight-icon-big">{c.icon}</span>
              <div className="insight-label">{c.label}</div>
              <div className="insight-value">{c.value}</div>
              <div className="insight-desc">{c.desc}</div>
            </div>
          ))}
        </div>
      </LockedSection>

      {/* Category breakdown */}
      <LockedSection isLocked={isGuest} message="Unlock Breakdown" targetRole="viewer">
        <div className="card animate-fadeUp">
          <div className="card-header">
            <div className="card-title">📊 Category Breakdown</div>
          </div>
          <div className="cat-list">
            {catTotals.map(([cat, val]) => (
              <div key={cat} className="cat-item">
                <div className="cat-dot" style={{ background: CATEGORY_COLORS[cat] || '#6b7280' }} />
                <div className="cat-name">{CATEGORY_EMOJIS[cat] || '📦'} {cat}</div>
                <div className="cat-bar-track">
                  <div
                    className="cat-bar-fill"
                    style={{
                      width: `${(val / maxCat * 100).toFixed(1)}%`,
                      background: CATEGORY_COLORS[cat] || '#6b7280',
                    }}
                  />
                </div>
                <div className="cat-amount">{fmt(val, currencyObj)}</div>
              </div>
            ))}
          </div>
        </div>
      </LockedSection>

      {/* Monthly comparison table */}
      <LockedSection isLocked={isGuest} message="Unlock Monthly Data" targetRole="viewer">
        <div className="card animate-fadeUp">
          <div className="card-header">
            <div className="card-title">📅 Monthly Comparison</div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="month-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Income</th>
                  <th>Expenses</th>
                  <th>Savings</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {monthlyTable.map((row, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{row.label}</td>
                    <td style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                      {fmt(row.income, currencyObj)}
                    </td>
                    <td style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)' }}>
                      {fmt(row.expense, currencyObj)}
                    </td>
                    <td style={{
                      color: row.savings >= 0 ? 'var(--accent)' : 'var(--red)',
                      fontFamily: 'var(--font-mono)',
                    }}>
                      {fmt(row.savings, currencyObj)}
                    </td>
                    <td>
                      <span className={`stat-pill ${row.rate >= 0 ? 'up' : 'down'}`} style={{ fontSize: 11 }}>
                        {row.rate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </LockedSection>
    </div>
  )
}
