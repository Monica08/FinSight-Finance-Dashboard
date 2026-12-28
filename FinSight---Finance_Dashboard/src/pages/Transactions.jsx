import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import TransactionModal from '../components/TransactionModal'
import { CATEGORY_COLORS, CATEGORY_EMOJIS } from '../data/transactions'
import { fmt } from '../utils/finance'

const PER_PAGE = 8

function GuestTransactionsBlock({ onUpgrade }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '60px 32px', textAlign: 'center', gap: 18, position: 'relative',
    }}>
      {/* Blurred fake rows */}
      <div style={{ width: '100%', pointerEvents: 'none', userSelect: 'none', marginBottom: 8 }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px',
            borderBottom: '1px solid var(--border)', opacity: 0.22 - i * 0.03,
            filter: 'blur(3px)',
          }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--border)' }} />
            <div style={{ flex: 2 }}>
              <div style={{ height: 12, borderRadius: 4, background: 'var(--border)', width: '50%', marginBottom: 5 }} />
              <div style={{ height: 9,  borderRadius: 4, background: 'var(--border)', width: '30%' }} />
            </div>
            <div style={{ height: 20, borderRadius: 4, background: 'var(--border)', width: 80 }} />
            <div style={{ height: 22, borderRadius: 20, background: 'var(--border)', width: 60 }} />
            <div style={{ height: 14, borderRadius: 4, background: 'var(--border)', width: 64 }} />
          </div>
        ))}
      </div>

      {/* Lock pill on top */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-accent)',
        borderRadius: 20, padding: '22px 32px',
        boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        backdropFilter: 'blur(12px)',
        minWidth: 300,
        animation: 'scaleIn 0.35s cubic-bezier(0.34,1.2,0.64,1)',
      }}>
        <div style={{ fontSize: 36 }}>🔒</div>
        <div>
          <div style={{
            fontFamily: 'Instrument Serif, serif',
            fontSize: 20, fontWeight: 700, marginBottom: 6,
            background: 'var(--grad-brand)', WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>Transactions Hidden</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 240 }}>
            Upgrade to <strong style={{ color: 'var(--accent)' }}>Viewer</strong> or{' '}
            <strong style={{ color: 'var(--accent)' }}>Admin</strong> to explore all your transaction history.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => onUpgrade('viewer')} style={{ fontSize: 13 }}>
            👁️ Switch to Viewer
          </button>
          <button className="btn btn-secondary" onClick={() => onUpgrade('admin')} style={{ fontSize: 13 }}>
            🛡️ Switch to Admin
          </button>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          You can switch back anytime from the sidebar
        </div>
      </div>
    </div>
  )
}

export default function Transactions() {
  const { transactions, role, setRole, deleteTransaction, toast, currencyObj } = useApp()
  const isAdmin  = role === 'admin'
  const isGuest  = role === 'guest'

  const [search,    setSearch]    = useState('')
  const [typeFilter,setTypeFilter]= useState('')
  const [catFilter, setCatFilter] = useState('')
  const [sortKey,   setSortKey]   = useState('date-desc')
  const [page,      setPage]      = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [sortCol,   setSortCol]   = useState('date')
  const [sortDir,   setSortDir]   = useState(-1)

  const categories = useMemo(() =>
    [...new Set(transactions.map(t => t.category))].sort(), [transactions])

  const filtered = useMemo(() => {
    let txs = [...transactions]
    if (search)     txs = txs.filter(t =>
      t.merchant.toLowerCase().includes(search.toLowerCase()) ||
      (t.note||'').toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()))
    if (typeFilter) txs = txs.filter(t => t.type === typeFilter)
    if (catFilter)  txs = txs.filter(t => t.category === catFilter)

    if      (sortKey === 'date-desc')    txs.sort((a,b) => new Date(b.date) - new Date(a.date))
    else if (sortKey === 'date-asc')     txs.sort((a,b) => new Date(a.date) - new Date(b.date))
    else if (sortKey === 'amount-desc')  txs.sort((a,b) => b.amount - a.amount)
    else if (sortKey === 'amount-asc')   txs.sort((a,b) => a.amount - b.amount)
    else txs.sort((a,b) => {
      const va = a[sortCol], vb = b[sortCol]
      if (sortCol === 'amount') return (va - vb) * sortDir
      if (sortCol === 'date')   return (new Date(va) - new Date(vb)) * sortDir
      return String(va).localeCompare(String(vb)) * sortDir
    })
    return txs
  }, [transactions, search, typeFilter, catFilter, sortKey, sortCol, sortDir])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paged      = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE)

  const handleColSort = (col) => {
    if (sortCol === col) setSortDir(d => d * -1)
    else { setSortCol(col); setSortDir(-1) }
  }

  const clearFilters = () => {
    setSearch(''); setTypeFilter(''); setCatFilter(''); setSortKey('date-desc'); setPage(1)
  }

  const openEdit = (tx) => { setEditing(tx); setModalOpen(true) }
  const openAdd  = () => { setEditing(null); setModalOpen(true) }

  const handleDelete = (id) => {
    if (!window.confirm('Delete this transaction?')) return
    deleteTransaction(id)
    toast('Transaction deleted', 'info')
  }

  const handleGuestUpgrade = (r) => {
    setRole(r)
    toast(`Switched to ${r} — transactions unlocked!`, 'success')
  }

  return (
    <div className="page">
      <div className="section-header">
        <div>
          <div className="section-title">All <span className="grad">Transactions</span></div>
          <div className="section-subtitle">
            {isGuest
              ? <span style={{ color: 'var(--red)' }}>🔒 Locked for guests</span>
              : `${filtered.length} transaction${filtered.length !== 1 ? 's' : ''} found`
            }
          </div>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openAdd}>+ Add Transaction</button>
        )}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {isGuest ? (
          <GuestTransactionsBlock onUpgrade={handleGuestUpgrade} />
        ) : (
          <>
            {/* Filters */}
            <div className="filters-row">
              <input className="filter-input" type="text"
                placeholder="🔍 Search merchant, category, note…"
                value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
              <select className="filter-select" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select className="filter-select" value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1) }}>
                <option value="">All Categories</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select className="filter-select" value={sortKey} onChange={e => { setSortKey(e.target.value); setPage(1) }}>
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
              </select>
              <button className="btn btn-secondary" style={{ padding:'8px 14px', fontSize:12 }} onClick={clearFilters}>✕ Clear</button>
            </div>

            {/* Table */}
            <div className="table-wrap">
              {paged.length === 0 ? (
                <div className="empty-state"><div className="e-icon">🔍</div><p>No transactions match your filters.</p></div>
              ) : (
                <table className="tx-table">
                  <thead>
                    <tr>
                      <th onClick={() => handleColSort('merchant')}>Merchant ↕</th>
                      <th onClick={() => handleColSort('category')}>Category ↕</th>
                      <th onClick={() => handleColSort('date')}>Date ↕</th>
                      <th onClick={() => handleColSort('type')}>Type ↕</th>
                      <th onClick={() => handleColSort('amount')}>Amount ↕</th>
                      {isAdmin && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map(t => (
                      <tr key={t.id}>
                        <td>
                          <div className="tx-merchant-cell">
                            <div className="tx-emoji">{t.emoji || CATEGORY_EMOJIS[t.category] || '📦'}</div>
                            <div>
                              <div className="tx-name">{t.merchant}</div>
                              {t.note && <div className="tx-note">{t.note}</div>}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="cat-badge" style={{
                            borderColor: (CATEGORY_COLORS[t.category]||'#6b7280')+'50',
                            color: CATEGORY_COLORS[t.category]||'#6b7280'
                          }}>
                            {CATEGORY_EMOJIS[t.category]||'📦'} {t.category}
                          </span>
                        </td>
                        <td><span className="tx-date">{t.date}</span></td>
                        <td><span className={`type-pill ${t.type}`}>{t.type==='income'?'↑ Income':'↓ Expense'}</span></td>
                        <td><span className={`amount-cell ${t.type}`}>{t.type==='income'?'+':'-'}{fmt(t.amount, currencyObj)}</span></td>
                        {isAdmin && (
                          <td>
                            <div className="row-actions">
                              <button className="row-btn edit" onClick={() => openEdit(t)} title="Edit">✏️</button>
                              <button className="row-btn del"  onClick={() => handleDelete(t.id)} title="Delete">🗑️</button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <span>Showing {(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE,filtered.length)} of {filtered.length}</span>
                <div className="page-btns">
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button key={i} className={`page-btn ${page===i+1?'active':''}`} onClick={() => setPage(i+1)}>{i+1}</button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {modalOpen && <TransactionModal editing={editing} onClose={() => { setModalOpen(false); setEditing(null) }} />}
    </div>
  )
}
