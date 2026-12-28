import { MONTHS_SHORT, DAYS } from '../data/transactions'

// currencyObj: { symbol, rate } — pass from context; fallback to USD
export const fmt = (n, currencyObj) => {
  const sym = currencyObj?.symbol ?? '$'
  const rate = currencyObj?.rate ?? 1
  const converted = Number(n) * rate
  // For large-rate currencies like JPY/INR skip decimals
  const decimals = rate >= 10 ? 0 : 2
  return sym + converted.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

export const fmtK = (n, currencyObj) => {
  const rate = currencyObj?.rate ?? 1
  const sym  = currencyObj?.symbol ?? '$'
  const converted = Number(n) * rate
  if (Math.abs(converted) >= 1000) return sym + (converted / 1000).toFixed(1) + 'k'
  return fmt(n, currencyObj)
}

export const sum = (txs, type) =>
  txs.filter(t => t.type === type).reduce((a, t) => a + t.amount, 0)

export const pct = (a, b) => b === 0 ? 0 : Math.round(((a - b) / b) * 100)

export const getThisMonth = (txs) => {
  const now = new Date()
  return txs.filter(t => {
    const d = new Date(t.date)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  })
}

export const getLastMonth = (txs) => {
  const now = new Date()
  const lm = now.getMonth() === 0 ? 11 : now.getMonth() - 1
  const ly = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear()
  return txs.filter(t => {
    const d = new Date(t.date)
    return d.getFullYear() === ly && d.getMonth() === lm
  })
}

export const getCategoryTotals = (txs) => {
  const totals = {}
  txs.filter(t => t.type === 'expense').forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount
  })
  return Object.entries(totals).sort((a, b) => b[1] - a[1])
}

export const getMonthlyData = (txs, monthsBack = 6) => {
  const now = new Date()
  return Array.from({ length: monthsBack }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (monthsBack - 1 - i), 1)
    const label = MONTHS_SHORT[d.getMonth()] + " '" + String(d.getFullYear()).slice(2)
    const monthTxs = txs.filter(t => {
      const td = new Date(t.date)
      return td.getFullYear() === d.getFullYear() && td.getMonth() === d.getMonth()
    })
    return {
      label,
      income: sum(monthTxs, 'income'),
      expense: sum(monthTxs, 'expense'),
      balance: sum(monthTxs, 'income') - sum(monthTxs, 'expense'),
    }
  })
}

export const getBalanceTrend = (txs, monthsBack = 6) => {
  const now = new Date()
  return Array.from({ length: monthsBack }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (monthsBack - 1 - i), 1)
    const cutoff = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59)
    const before = txs.filter(t => new Date(t.date) <= cutoff)
    return {
      label: MONTHS_SHORT[d.getMonth()] + " '" + String(d.getFullYear()).slice(2),
      value: sum(before, 'income') - sum(before, 'expense'),
    }
  })
}

export const getInsights = (txs) => {
  const expenses = txs.filter(t => t.type === 'expense')
  const incomes  = txs.filter(t => t.type === 'income')
  const catTotals = getCategoryTotals(txs)
  const topCat = catTotals[0] ?? ['—', 0]

  const totalInc = sum(txs, 'income')
  const totalExp = sum(txs, 'expense')
  const savingsRate = totalInc > 0 ? Math.round(((totalInc - totalExp) / totalInc) * 100) : 0

  const dayCounts = {}
  txs.forEach(t => {
    const d = new Date(t.date).getDay()
    dayCounts[d] = (dayCounts[d] || 0) + 1
  })
  const topDayEntry = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]
  const topDay = topDayEntry ? DAYS[topDayEntry[0]] : '—'
  const topDayCount = topDayEntry ? topDayEntry[1] : 0

  const bigExp = [...expenses].sort((a, b) => b.amount - a.amount)[0]
  const bigInc = [...incomes].sort((a, b) => b.amount - a.amount)[0]
  const uniqueDays = new Set(expenses.map(t => t.date)).size
  const avgDaily = uniqueDays > 0 ? totalExp / uniqueDays : 0

  return { topCat, savingsRate, topDay, topDayCount, bigExp, bigInc, avgDaily, totalInc, totalExp }
}

export const getMonthlyTable = (txs, count = 6) => {
  const monthly = {}
  txs.forEach(t => {
    const d = new Date(t.date)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!monthly[key]) monthly[key] = { income: 0, expense: 0 }
    monthly[key][t.type] += t.amount
  })
  return Object.entries(monthly)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, count)
    .map(([key, data]) => {
      const [year, month] = key.split('-')
      const savings = data.income - data.expense
      const rate = data.income > 0 ? Math.round((savings / data.income) * 100) : 0
      return {
        label: `${MONTHS_SHORT[parseInt(month) - 1]} ${year}`,
        income: data.income,
        expense: data.expense,
        savings,
        rate,
      }
    })
}
