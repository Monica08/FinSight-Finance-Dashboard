import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORY_EMOJIS, ALL_CATEGORIES } from '../data/transactions'

export default function TransactionModal({ editing, onClose }) {
  const { addTransaction, updateTransaction, toast } = useApp()

  const [form, setForm] = useState({
    merchant: '',
    amount: '',
    type: 'expense',
    category: 'Food & Dining',
    date: new Date().toISOString().split('T')[0],
    note: '',
  })

  useEffect(() => {
    if (editing) {
      setForm({
        merchant: editing.merchant,
        amount: editing.amount,
        type: editing.type,
        category: editing.category,
        date: editing.date,
        note: editing.note || '',
      })
    }
  }, [editing])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => {
    if (!form.merchant.trim() || !form.amount || !form.date) {
      toast('Please fill all required fields', 'error')
      return
    }
    const amount = parseFloat(form.amount)
    if (isNaN(amount) || amount <= 0) {
      toast('Amount must be a positive number', 'error')
      return
    }
    const tx = { ...form, amount, emoji: CATEGORY_EMOJIS[form.category] || '📦' }
    if (editing) {
      updateTransaction(editing.id, tx)
      toast('Transaction updated ✓', 'success')
    } else {
      addTransaction(tx)
      toast('Transaction added ✓', 'success')
    }
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target.classList.contains('modal-backdrop') && onClose()}>
      <div className="modal-box">
        <div className="modal-title">{editing ? 'Edit Transaction' : 'New Transaction'}</div>
        <div className="modal-subtitle">Fill in the details below.</div>

        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Merchant / Description *</label>
            <input className="form-input" value={form.merchant} onChange={e => set('merchant', e.target.value)} placeholder="e.g. Netflix, Salary…" />
          </div>
          <div className="form-group">
            <label className="form-label">Amount ($) *</label>
            <input className="form-input" type="number" step="0.01" min="0" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-input" value={form.type} onChange={e => set('type', e.target.value)}>
              <option value="expense">💸 Expense</option>
              <option value="income">💵 Income</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
              {ALL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
          <div className="form-group full">
            <label className="form-label">Note (optional)</label>
            <input className="form-input" value={form.note} onChange={e => set('note', e.target.value)} placeholder="Any extra details…" />
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>💾 Save Transaction</button>
        </div>
      </div>
    </div>
  )
}
