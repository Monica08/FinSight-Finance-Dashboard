import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { SEED_TRANSACTIONS } from '../data/transactions'

const AppContext = createContext(null)
const STORAGE_KEY = 'finsight_v3'

export const CURRENCIES = [
  { code: 'USD', symbol: '$',  flag: '🇺🇸', name: 'US Dollar',     rate: 1 },
  { code: 'INR', symbol: '₹',  flag: '🇮🇳', name: 'Indian Rupee',  rate: 83.5 },
  { code: 'EUR', symbol: '€',  flag: '🇪🇺', name: 'Euro',          rate: 0.92 },
  { code: 'GBP', symbol: '£',  flag: '🇬🇧', name: 'British Pound', rate: 0.79 },
  { code: 'JPY', symbol: '¥',  flag: '🇯🇵', name: 'Japanese Yen',  rate: 151.2 },
  { code: 'AED', symbol: 'د.إ',flag: '🇦🇪', name: 'UAE Dirham',    rate: 3.67 },
  { code: 'SGD', symbol: 'S$', flag: '🇸🇬', name: 'Singapore $',   rate: 1.35 },
  { code: 'AUD', symbol: 'A$', flag: '🇦🇺', name: 'Aus Dollar',    rate: 1.53 },
]

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

function saveToStorage(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch {}
}

export function AppProvider({ children }) {
  const saved = loadFromStorage()

  const [transactions, setTransactions] = useState(
    saved?.transactions ?? JSON.parse(JSON.stringify(SEED_TRANSACTIONS))
  )
  const [role, setRole]         = useState(saved?.role ?? 'guest')
  const [theme, setTheme]       = useState(saved?.theme ?? 'dark')
  const [currency, setCurrency] = useState(saved?.currency ?? 'USD')
  const [chartKey, setChartKey] = useState(0)   // increment to force chart remount/re-animate
  const [toasts, setToasts]     = useState([])

  useEffect(() => {
    saveToStorage({ transactions, role, theme, currency })
  }, [transactions, role, theme, currency])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    // remount charts after a tiny delay so CSS vars are resolved first
    const t = setTimeout(() => setChartKey(k => k + 1), 80)
    return () => clearTimeout(t)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'dark' ? 'light' : 'dark')
  }, [])

  const cycleRole = useCallback(() => {
    const roles = ['guest', 'viewer', 'admin']
    setRole(r => roles[(roles.indexOf(r) + 1) % roles.length])
  }, [])

  const addTransaction = useCallback((tx) => {
    setTransactions(prev => {
      const newId = Math.max(0, ...prev.map(t => t.id)) + 1
      return [{ ...tx, id: newId }, ...prev]
    })
  }, [])

  const updateTransaction = useCallback((id, updates) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }, [])

  const deleteTransaction = useCallback((id) => {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, msg, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3400)
  }, [])

  // resolved currency object
  const currencyObj = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0]

  return (
    <AppContext.Provider value={{
      transactions, role, setRole, theme, toggleTheme, cycleRole,
      addTransaction, updateTransaction, deleteTransaction,
      toasts, toast,
      currency, setCurrency, currencyObj, chartKey,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
