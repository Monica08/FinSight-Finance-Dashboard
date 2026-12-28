import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { LockedSection } from '../components/LockOverlay'
import { fmt } from '../utils/finance'
import { MONTHS_SHORT } from '../data/transactions'

const CustomTooltip = ({ active, payload, label, currencyObj }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '10px 16px', fontSize: 12, boxShadow: 'var(--shadow-md)',
    }}>
      <div style={{ color: 'var(--text-secondary)', marginBottom: 6, fontSize: 11, fontWeight: 600 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.stroke, fontFamily: 'var(--font-mono)', fontWeight: 600, marginBottom: 2 }}>
          {p.name}: {fmt(p.value, currencyObj)}
        </div>
      ))}
    </div>
  )
}

export default function Overview({ onNavigate }) {
  const { transactions, role, setRole, toast, currencyObj, chartKey } = useApp()
  const isGuest = role === 'guest'
  const isAdmin = role === 'admin'

  const allMonths = Array.from({ length: 12 }, (_, i) => {
    const label = MONTHS_SHORT[i]
    const txs = transactions.filter(t => {
      const td = new Date(t.date)
      return td.getFullYear() === 2026 && td.getMonth() === i
    })
    const income  = txs.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0)
    const expense = txs.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0)
    return { label, income, expense }
  })

  const yFmt = (v) => {
    const rate = currencyObj?.rate ?? 1
    const sym  = currencyObj?.symbol ?? '$'
    const conv = v * rate
    if (Math.abs(conv) >= 1000) return sym + (conv / 1000).toFixed(0) + 'k'
    return sym + conv.toFixed(0)
  }

  return (
    <div className="page">
      <div className="section-header">
        <div>
          <div className="section-title">Annual <span className="grad">Overview</span></div>
          <div className="section-subtitle">Full year summary — 2026</div>
        </div>
      </div>

      {/* Annual chart — locked for guest */}
      <LockedSection isLocked={isGuest} message="Unlock Full Analytics" targetRole="viewer">
        <div className="card animate-fadeUp">
          <div className="card-header">
            <div className="card-title">📈 Income vs Expenses — Full Year 2026</div>
          </div>
          <ResponsiveContainer key={`annual-${chartKey}`} width="100%" height={300}>
            <AreaChart data={allMonths} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradAnnualInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00e5a0" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00e5a0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAnnualExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff4d72" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#ff4d72" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'DM Sans, sans-serif' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--text-secondary)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={false} tickLine={false}
                tickFormatter={yFmt}
                width={64}
              />
              <Tooltip content={<CustomTooltip currencyObj={currencyObj} />} />
              <Legend
                iconType="circle" iconSize={8}
                wrapperStyle={{ fontSize: 11, fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)' }}
              />
              <Area
                type="monotone" dataKey="income" name="Income"
                stroke="#00e5a0" strokeWidth={2.5} fill="url(#gradAnnualInc)"
                dot={{ fill: '#00e5a0', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 7, fill: '#00e5a0', stroke: 'var(--bg-card)', strokeWidth: 2 }}
              />
              <Area
                type="monotone" dataKey="expense" name="Expenses"
                stroke="#ff4d72" strokeWidth={2.5} fill="url(#gradAnnualExp)"
                dot={{ fill: '#ff4d72', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 7, fill: '#ff4d72', stroke: 'var(--bg-card)', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </LockedSection>

      {/* CTA card for guest / viewer */}
      {!isAdmin && (
        <div className="cta-card animate-fadeUp">
          <div className="cta-title">
            Ready to take{' '}
            <span style={{
              background: 'var(--grad-brand)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              control?
            </span>
          </div>
          <div className="cta-subtitle">
            Unlock full admin access to add transactions, edit data, and export detailed financial reports.
          </div>
          <div className="cta-btns">
            <button
              className="btn btn-primary"
              style={{ fontSize: 14, padding: '12px 28px' }}
              onClick={() => { setRole('admin'); toast('Switched to Admin — welcome! 🎉', 'success') }}
            >
              🛡️ Switch to Admin
            </button>
            <button
              className="btn btn-secondary"
              style={{ fontSize: 14, padding: '12px 28px' }}
              onClick={() => onNavigate('insights')}
            >
              🔮 Explore Insights
            </button>
          </div>
          <div className="cta-features">
            <span className="cta-feat">Add &amp; Edit Transactions</span>
            <span className="cta-feat">Export CSV</span>
            <span className="cta-feat">Full Analytics</span>
            <span className="cta-feat">Persistent Data</span>
          </div>
        </div>
      )}
    </div>
  )
}
