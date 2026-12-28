import { useState, useRef, useEffect } from 'react'
import { useApp, CURRENCIES } from '../context/AppContext'

const ROLE_NAMES    = { guest: 'Guest', viewer: 'Viewer', admin: 'Admin' }
const ROLE_INITIALS = { guest: 'G',     viewer: 'V',      admin: 'A' }
const ROLE_ICONS    = { guest: '👤',    viewer: '👁️',     admin: '🛡️' }

export default function Topbar({ onMenuClick, onSearch }) {
  const { role, setRole, theme, toggleTheme, toast, transactions, currency, setCurrency, currencyObj } = useApp()
  const [currOpen, setCurrOpen] = useState(false)
  const [roleOpen, setRoleOpen] = useState(false)
  const currRef = useRef(null)
  const roleRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (currRef.current && !currRef.current.contains(e.target)) setCurrOpen(false)
      if (roleRef.current && !roleRef.current.contains(e.target)) setRoleOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleExport = () => {
    const headers = ['Date','Merchant','Category','Type','Amount','Note']
    const rows = transactions.map(t => [t.date, t.merchant, t.category, t.type, t.amount, t.note || ''])
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = 'finsight_transactions.csv'; a.click()
    URL.revokeObjectURL(url)
    toast('CSV exported ✓', 'success')
  }

  const handleRoleSwitch = (r) => {
    setRole(r)
    setRoleOpen(false)
    toast(`Switched to ${r} mode`, r === 'admin' ? 'success' : 'info')
  }

  return (
    <header className="topbar">
      <button className="hamburger" onClick={onMenuClick}>☰</button>

      <div className="topbar-greeting">
        Good morning, <strong className="grad">{ROLE_NAMES[role]}</strong> 👋
      </div>

      <div className="search-wrap">
        <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
        <input type="text" placeholder="Search transactions…" onChange={e => onSearch(e.target.value)} />
      </div>

      <div className="topbar-actions">
        <button className="export-btn" onClick={handleExport} title="Export CSV">⬇ Export</button>

        {/* ── Currency Dropdown ── */}
        <div className="tb-dropdown" ref={currRef}>
          <button
            className="tb-dropdown-trigger"
            onClick={() => { setCurrOpen(o => !o); setRoleOpen(false) }}
            title="Change currency"
          >
            <span style={{ fontSize: 16 }}>{currencyObj.flag}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>{currency}</span>
            <span className={`tb-chevron ${currOpen ? 'open' : ''}`}>▾</span>
          </button>
          {currOpen && (
            <div className="tb-dropdown-menu">
              <div className="tb-dropdown-header">Select Currency</div>
              {CURRENCIES.map(c => (
                <div
                  key={c.code}
                  className={`tb-dropdown-item ${c.code === currency ? 'active' : ''}`}
                  onClick={() => { setCurrency(c.code); setCurrOpen(false); toast(`Currency: ${c.name}`, 'info') }}
                >
                  <span style={{ fontSize: 18 }}>{c.flag}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      {c.code} <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{c.symbol}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.name}</div>
                  </div>
                  {c.code === currency && <span style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 800 }}>✓</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Theme toggle ── */}
        <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? '🌙' : '☀️'}
        </button>

        {/* ── Switch Role Dropdown (top-right) ── */}
        <div className="tb-dropdown" ref={roleRef}>
          <button
            className="tb-role-trigger"
            onClick={() => { setRoleOpen(o => !o); setCurrOpen(false) }}
            title="Switch role"
          >
            <span style={{ fontSize: 15 }}>{ROLE_ICONS[role]}</span>
            <span style={{ fontSize: 12, fontWeight: 700 }}>{ROLE_NAMES[role]}</span>
            <span className={`role-status-dot ${role}`} />
            <span className={`tb-chevron ${roleOpen ? 'open' : ''}`}>▾</span>
          </button>
          {roleOpen && (
            <div className="tb-dropdown-menu" style={{ minWidth: 200, right: 0, left: 'auto' }}>
              <div className="tb-dropdown-header">Switch Role</div>
              {['guest','viewer','admin'].map(r => (
                <div
                  key={r}
                  className={`tb-dropdown-item ${r === role ? 'active' : ''}`}
                  onClick={() => handleRoleSwitch(r)}
                >
                  <span style={{ fontSize: 17 }}>{ROLE_ICONS[r]}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, textTransform: 'capitalize' }}>{r}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {r === 'guest' ? 'Locked charts & data' : r === 'viewer' ? 'Full view, no edits' : 'Full access + edits'}
                    </div>
                  </div>
                  {r === role && <span style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 800 }}>✓</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Avatar */}
        <button className="avatar-btn" title="Profile">
          {ROLE_INITIALS[role]}
        </button>
      </div>
    </header>
  )
}
