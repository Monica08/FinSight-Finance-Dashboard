import { useApp } from '../context/AppContext'

const ROLE_LABELS = {
  guest:  '● Guest Access',
  viewer: '● Viewer Mode',
  admin:  '🛡 Admin Access',
}

const NAV_ITEMS = [
  { id: 'dashboard',    icon: '⚡', label: 'Dashboard' },
  { id: 'transactions', icon: '💳', label: 'Transactions' },
  { id: 'insights',     icon: '🔮', label: 'Insights' },
  { id: 'overview',     icon: '📊', label: 'Overview' },
]

export default function Sidebar({ activePage, onNav, isOpen, onClose }) {
  const { role, setRole, cycleRole, toast, transactions, currencyObj } = useApp()

  const handleRoleChange = (e) => {
    const r = e.target.value
    setRole(r)
    toast(`Switched to ${r} role`, r === 'admin' ? 'success' : 'info')
  }

  const handleCycle = () => {
    const roles = ['guest', 'viewer', 'admin']
    const next = roles[(roles.indexOf(role) + 1) % roles.length]
    cycleRole()
    toast(`Now in ${next} mode`, next === 'admin' ? 'success' : 'info')
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="sidebar-mobile-overlay open"
          onClick={onClose}
          style={{ display: 'block' }}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-orb">💹</div>
          <div className="logo-wordmark">FinSight</div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">Main</div>
          {NAV_ITEMS.slice(0, 3).map(item => (
            <div
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => { onNav(item.id); onClose() }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.id === 'transactions' && (
                <span className="nav-badge">{transactions.length}</span>
              )}
            </div>
          ))}

          <div className="nav-section-label" style={{ marginTop: 8 }}>Reports</div>
          {NAV_ITEMS.slice(3).map(item => (
            <div
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => { onNav(item.id); onClose() }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </div>
          ))}

          {/* Currency indicator */}
          <div style={{
            margin: '16px 12px 0',
            padding: '10px 12px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <span style={{ fontSize: 18 }}>{currencyObj.flag}</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>
                {currencyObj.name}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                1 USD = {currencyObj.rate} {currencyObj.code}
              </div>
            </div>
          </div>
        </nav>

        {/* Role panel */}
        <div className="role-panel">
          <div className="role-panel-label">Current Role</div>
          <div className="role-select-wrap">
            <select className="role-select" value={role} onChange={handleRoleChange}>
              <option value="guest">👤 Guest</option>
              <option value="viewer">👁️ Viewer</option>
              <option value="admin">🛡️ Admin</option>
            </select>
            <span className="role-select-chevron">▾</span>
          </div>
          <div className={`role-badge ${role}`} style={{ marginBottom: 9 }}>
            {ROLE_LABELS[role]}
          </div>
          <button className="btn-cycle-role" onClick={handleCycle}>
            ⇄ Switch Role
          </button>
        </div>
      </aside>
    </>
  )
}
