import { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Sector,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { useApp } from '../context/AppContext'
import StatCard from '../components/StatCard'
import { LockedSection } from '../components/LockOverlay'
import TransactionModal from '../components/TransactionModal'
import {
  fmt, sum, pct, getThisMonth, getLastMonth,
  getBalanceTrend, getMonthlyData, getCategoryTotals
} from '../utils/finance'
import { CATEGORY_COLORS, CATEGORY_EMOJIS } from '../data/transactions'

/* ─── Tooltips ─── */
const BalanceTooltip = ({ active, payload, label, currencyObj }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border-accent)',
      borderRadius: 12, padding: '11px 16px', fontSize: 12, boxShadow: 'var(--shadow-md)',
    }}>
      <div style={{ color: 'var(--text-secondary)', marginBottom: 5, fontSize: 11 }}>{label}</div>
      <div style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14 }}>
        {fmt(payload[0].value, currencyObj)}
      </div>
    </div>
  )
}

const BarTooltip = ({ active, payload, label, currencyObj }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '10px 16px', fontSize: 12, boxShadow: 'var(--shadow-md)',
    }}>
      <div style={{ color: 'var(--text-secondary)', marginBottom: 6, fontSize: 11, fontWeight: 600 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.fill, fontFamily: 'var(--font-mono)', fontWeight: 600, marginBottom: 2 }}>
          {p.name}: {fmt(p.value, currencyObj)}
        </div>
      ))}
    </div>
  )
}

/* Rich pie tooltip */
const PieTooltip = ({ active, payload, currencyObj }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div style={{
      background: 'var(--bg-card)', border: `1px solid ${d.payload.fill}55`,
      borderRadius: 12, padding: '12px 16px', fontSize: 12,
      boxShadow: `0 8px 24px ${d.payload.fill}30`,
      minWidth: 160,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.payload.fill, flexShrink: 0 }} />
        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>
          {CATEGORY_EMOJIS[d.name] || '📦'} {d.name}
        </div>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 15, color: d.payload.fill }}>
        {fmt(d.value, currencyObj)}
      </div>
      <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 3 }}>
        {d.payload.percent ? (d.payload.percent * 100).toFixed(1) + '% of total' : ''}
      </div>
    </div>
  )
}

/* Active pie slice renderer */
const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props
  return (
    <g>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 8}
        startAngle={startAngle} endAngle={endAngle} fill={fill} opacity={1} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 11} outerRadius={outerRadius + 14}
        startAngle={startAngle} endAngle={endAngle} fill={fill} opacity={0.5} />
    </g>
  )
}

/* Rich legend for Pie that also responds to hover */
const PieLegend = ({ data, activeIndex, onEnter, onLeave }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, padding: '4px 0' }}>
    {data.map((item, i) => (
      <div
        key={i}
        onMouseEnter={() => onEnter(i)}
        onMouseLeave={onLeave}
        style={{
          display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
          padding: '5px 8px', borderRadius: 8,
          background: activeIndex === i ? (CATEGORY_COLORS[item.name] + '18') : 'transparent',
          border: `1px solid ${activeIndex === i ? (CATEGORY_COLORS[item.name] + '55') : 'transparent'}`,
          transition: 'all 0.18s ease',
          transform: activeIndex === i ? 'translateX(3px)' : 'none',
        }}
      >
        <div style={{ width: 9, height: 9, borderRadius: '50%', background: CATEGORY_COLORS[item.name] || '#6b7280', flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', flex: 1 }}>{item.name}</span>
      </div>
    ))}
  </div>
)

export default function Dashboard({ onNavigate }) {
  const { transactions, role, setRole, toast, currencyObj, chartKey } = useApp()
  const [highlightedChart, setHighlightedChart] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [activePieIndex, setActivePieIndex] = useState(null)

  const isGuest = role === 'guest'
  const isAdmin = role === 'admin'

  const thisMonth = getThisMonth(transactions)
  const lastMonth = getLastMonth(transactions)
  const income   = sum(thisMonth, 'income')
  const expenses = sum(thisMonth, 'expense')
  const savings  = income - expenses
  const balance  = sum(transactions, 'income') - sum(transactions, 'expense')
  const ip = pct(income, sum(lastMonth, 'income'))
  const ep = pct(expenses, sum(lastMonth, 'expense'))

  const balanceTrend = getBalanceTrend(transactions, 6)
  const monthlyData  = getMonthlyData(transactions, 6)
  const catTotals    = getCategoryTotals(transactions).slice(0, 6)
  const pieData      = catTotals.map(([name, value]) => ({ name, value }))

  const allRecent  = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date))
  // Guest sees only 2; others see 5
  const visibleRecent = isGuest ? allRecent.slice(0, 2) : allRecent.slice(0, 5)
  const hiddenCount   = isGuest ? Math.max(0, allRecent.length - 2) : 0

  const chartCardStyle = (id) => ({
    transition: 'border-color 0.25s, box-shadow 0.25s',
    borderColor: highlightedChart === id ? 'var(--border-accent)' : undefined,
    boxShadow:   highlightedChart === id ? '0 0 0 2px var(--accent-dim)' : undefined,
  })

  const handleChartClick = (id) => {
    if (isGuest) return
    setHighlightedChart(h => h === id ? null : id)
  }

  // YAxis tick formatter using currency
  const yFmt = (v) => {
    const rate = currencyObj?.rate ?? 1
    const sym  = currencyObj?.symbol ?? '$'
    const conv = v * rate
    if (Math.abs(conv) >= 1000) return sym + (conv / 1000).toFixed(0) + 'k'
    return sym + conv.toFixed(0)
  }

  return (
    <div className="page">

      {/* ── Guest Banner ── */}
      {isGuest && (
        <div className="guest-banner animate-fadeUp">
          <div className="guest-banner-icon">🚀</div>
          <div className="guest-banner-body">
            <h3>You're viewing as a Guest</h3>
            <p>Charts are locked &amp; transactions hidden. Switch to <strong>Viewer</strong> to explore analytics, or <strong>Admin</strong> to manage data.</p>
          </div>
          <div className="guest-banner-actions">
            <button className="btn btn-primary"   onClick={() => { setRole('admin');  toast('Switched to Admin 🛡️', 'success') }}>🛡️ Become Admin</button>
            <button className="btn btn-secondary" onClick={() => { setRole('viewer'); toast('Switched to Viewer', 'info') }}>👁️ Try Viewer</button>
          </div>
        </div>
      )}

      {/* ── Section Header ── */}
      <div className="section-header">
        <div>
          <div className="section-title">Financial <span className="grad">Overview</span></div>
          <div className="section-subtitle"><span className="pulse-dot" /> Live · April 2026</div>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>+ Add Transaction</button>
        )}
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid-4 stagger">
        <StatCard icon="💰" label="Total Balance"    value={fmt(balance,  currencyObj)} change={`↑ ${Math.abs(ip)}% vs last month`}         changeDir="up"                    colorClass="stat-icon-green"  glowClass="stat-glow-green"  />
        <StatCard icon="📈" label="Monthly Income"   value={fmt(income,   currencyObj)} change={`${ip>=0?'↑':'↓'} ${Math.abs(ip)}%`}         changeDir={ip>=0?'up':'down'}     colorClass="stat-icon-blue"   glowClass="stat-glow-blue"   />
        <StatCard icon="📉" label="Monthly Expenses" value={fmt(expenses, currencyObj)} change={`${ep>0?'↑':'↓'} ${Math.abs(ep)}%`}          changeDir={ep>0?'down':'up'}      colorClass="stat-icon-red"    glowClass="stat-glow-red"    />
        <StatCard icon="🎯" label="Net Savings"      value={fmt(savings,  currencyObj)} change={savings>=0?'✓ Positive':'⚠ Deficit'}          changeDir={savings>=0?'up':'down'} colorClass="stat-icon-purple" glowClass="stat-glow-purple" />
      </div>

      {/* ── Charts Row 1 ── */}
      <div className="grid-2-1">

        {/* Balance Trend */}
        <div className="card animate-fadeUp" style={chartCardStyle('balance')} onClick={() => handleChartClick('balance')}>
          <div className="card-header">
            <div className="card-title">💹 Balance Trend — 6 Months</div>
            {!isGuest && highlightedChart === 'balance' && (
              <span className="stat-pill neutral" style={{ fontSize: 10 }}>● Active</span>
            )}
          </div>
          <LockedSection isLocked={isGuest} message="Unlock Balance Trend" targetRole="viewer">
            <ResponsiveContainer key={`balance-${chartKey}`} width="100%" height={220}>
              <AreaChart data={balanceTrend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00e5a0" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#00e5a0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'DM Sans, sans-serif' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }} axisLine={false} tickLine={false} tickFormatter={yFmt} width={60} />
                <Tooltip content={<BalanceTooltip currencyObj={currencyObj} />} />
                <Area type="monotone" dataKey="value" name="Balance" stroke="#00e5a0" strokeWidth={2.5}
                  fill="url(#gradBalance)"
                  dot={{ fill: '#00e5a0', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 7, fill: '#00e5a0', stroke: 'var(--bg-card)', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </LockedSection>
        </div>

        {/* Category Pie — with active slice + rich legend */}
        <div className="card animate-fadeUp" style={{ ...chartCardStyle('pie'), animationDelay: '80ms' }} onClick={() => handleChartClick('pie')}>
          <div className="card-header">
            <div className="card-title">🍩 Spending</div>
          </div>
          <LockedSection isLocked={isGuest} message="Unlock Spending Chart" targetRole="viewer">
            <div style={{ display: 'flex', gap: 0, alignItems: 'center' }}>
              <ResponsiveContainer key={`pie-${chartKey}`} width="55%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%" cy="50%"
                    innerRadius={52} outerRadius={86}
                    paddingAngle={3}
                    dataKey="value"
                    activeIndex={activePieIndex}
                    activeShape={renderActiveShape}
                    onMouseEnter={(_, i) => setActivePieIndex(i)}
                    onMouseLeave={() => setActivePieIndex(null)}
                  >
                    {pieData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={CATEGORY_COLORS[entry.name] || '#6b7280'}
                        stroke="transparent"
                        opacity={activePieIndex === null || activePieIndex === i ? 1 : 0.4}
                        style={{ transition: 'opacity 0.18s ease, transform 0.18s ease', cursor: 'pointer' }}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip currencyObj={currencyObj} />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <PieLegend
                  data={pieData}
                  activeIndex={activePieIndex}
                  onEnter={(i) => setActivePieIndex(i)}
                  onLeave={() => setActivePieIndex(null)}
                />
              </div>
            </div>
          </LockedSection>
        </div>
      </div>

      {/* ── Charts Row 2 ── */}
      <div className="grid-2">

        {/* Income vs Expenses bar */}
        <div className="card animate-fadeUp" style={chartCardStyle('bar')} onClick={() => handleChartClick('bar')}>
          <div className="card-header">
            <div className="card-title">📊 Income vs Expenses</div>
          </div>
          <LockedSection isLocked={isGuest} message="Unlock Monthly Comparison" targetRole="viewer">
            <ResponsiveContainer key={`bar-${chartKey}`} width="100%" height={210}>
              <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 10, fontFamily: 'DM Sans, sans-serif' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }} axisLine={false} tickLine={false} tickFormatter={yFmt} width={60} />
                <Tooltip content={<BarTooltip currencyObj={currencyObj} />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)' }} />
                <Bar dataKey="income"  name="Income"   fill="#00e5a0" radius={[5,5,0,0]} opacity={0.88} />
                <Bar dataKey="expense" name="Expenses" fill="#ff4d72" radius={[5,5,0,0]} opacity={0.88} />
              </BarChart>
            </ResponsiveContainer>
          </LockedSection>
        </div>

        {/* Recent Transactions — guest sees 2 + upgrade prompt */}
        <div className="card animate-fadeUp" style={{ animationDelay: '80ms' }}>
          <div className="card-header">
            <div className="card-title">🕒 Recent Transactions</div>
            {!isGuest && (
              <span className="card-action" onClick={() => onNavigate('transactions')}>See All →</span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {visibleRecent.length === 0 ? (
              <div className="empty-state"><div className="e-icon">📭</div><p>No transactions yet</p></div>
            ) : visibleRecent.map(t => (
              <div key={t.id}
                style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 6px', borderRadius:10, cursor:'default', transition:'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div className="tx-emoji">{t.emoji || CATEGORY_EMOJIS[t.category] || '📦'}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{t.merchant}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.date}</div>
                </div>
                <div className={`amount-cell ${t.type}`}>
                  {t.type === 'income' ? '+' : '-'}{fmt(t.amount, currencyObj)}
                </div>
              </div>
            ))}
          </div>

          {/* Guest — locked rest */}
          {isGuest && hiddenCount > 0 && (
            <div className="recent-lock-gate">
              {/* Faded rows preview */}
              <div className="recent-fade-rows">
                {allRecent.slice(2, 5).map(t => (
                  <div key={t.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 6px', borderRadius:10, opacity:0.18, userSelect:'none', pointerEvents:'none' }}>
                    <div className="tx-emoji">📦</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500, background:'var(--border)', borderRadius:4, height:12, width:'60%' }} />
                      <div style={{ fontSize:11, marginTop:4, background:'var(--border)', borderRadius:4, height:9, width:'35%' }} />
                    </div>
                    <div style={{ fontFamily:'var(--font-mono)', fontSize:13, background:'var(--border)', borderRadius:4, height:12, width:48 }} />
                  </div>
                ))}
              </div>
              {/* Gradient fade overlay */}
              <div className="recent-lock-overlay" style={{
                background: `linear-gradient(to bottom, transparent 0%, var(--bg-card) 60%)`,
              }}>
                <div className="recent-lock-pill">
                  <span style={{ fontSize: 20 }}>🔒</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>
                      {hiddenCount} more transactions hidden
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Upgrade to view all</div>
                  </div>
                  <button className="lock-cta-btn" style={{ padding: '6px 14px', fontSize: 12 }}
                    onClick={() => { setRole('viewer'); toast('Switched to Viewer — all transactions visible!', 'success') }}>
                    Unlock →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {modalOpen && <TransactionModal onClose={() => setModalOpen(false)} />}
    </div>
  )
}
