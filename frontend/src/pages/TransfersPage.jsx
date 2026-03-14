// Transfers Page — internal stock transfers between locations
import { useEffect, useState } from 'react'
import { Plus, X, Save, CheckCircle, XCircle } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import * as inventoryApi from '../services/inventoryApi'
import { toArray } from '../utils/toArray'

function TransfersPage() {
  const { products, locations, loadProducts, loadLocations } = useDashboard()
  const [transfers, setTransfers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ source_location_id: '', destination_location_id: '', reference: '', lines: [{ product_id: '', quantity: '' }] })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadTransfers = async () => {
    try {
      const { data } = await inventoryApi.fetchOperations({ type: 'transfer' })
      setTransfers(data || [])
    } catch (e) { console.error(e) }
  }

  useEffect(() => { loadTransfers(); loadProducts(); loadLocations() }, [])

  const addLine = () => setForm({ ...form, lines: [...form.lines, { product_id: '', quantity: '' }] })
  const removeLine = (i) => setForm({ ...form, lines: form.lines.filter((_, idx) => idx !== i) })
  const updateLine = (i, field, value) => {
    const lines = [...form.lines]
    lines[i] = { ...lines[i], [field]: value }
    setForm({ ...form, lines })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.source_location_id || !form.destination_location_id) return setError('Select both source and destination locations')
    if (form.source_location_id === form.destination_location_id) return setError('Source and destination must be different')
    if (form.lines.some(l => !l.product_id || !l.quantity)) return setError('All lines must have product and quantity')
    setLoading(true)
    try {
      await inventoryApi.createTransfer(form)
      setShowForm(false)
      setForm({ source_location_id: '', destination_location_id: '', reference: '', lines: [{ product_id: '', quantity: '' }] })
      loadTransfers()
    } catch (err) { setError(err.response?.data?.error || 'Failed to create transfer') }
    finally { setLoading(false) }
  }

  const handleValidate = async (id) => {
    try { await inventoryApi.validateTransfer(id); loadTransfers() }
    catch (err) { alert(err.response?.data?.error || 'Validation failed') }
  }

  const handleCancel = async (id) => {
    try { await inventoryApi.cancelOperation(id); loadTransfers() }
    catch (err) { alert(err.response?.data?.error || 'Cancel failed') }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Internal Transfers</h1>
          <p className="page-subtitle">Move stock between warehouses and locations</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Transfer
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal modal--wide" onClick={e => e.stopPropagation()}>
            <div className="modal__header">
              <h2>Create Internal Transfer</h2>
              <button className="modal__close" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal__body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Source Location *</label>
                  <select value={form.source_location_id} onChange={e => setForm({ ...form, source_location_id: e.target.value })} required>
                    <option value="">Select source</option>
                    {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Destination Location *</label>
                  <select value={form.destination_location_id} onChange={e => setForm({ ...form, destination_location_id: e.target.value })} required>
                    <option value="">Select destination</option>
                    {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Reference</label>
                  <input type="text" value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} placeholder="e.g. INT-001" />
                </div>
              </div>
              <h4 className="form-section-title">Product Lines</h4>
              {form.lines.map((line, i) => (
                <div key={i} className="form-line">
                  <select value={line.product_id} onChange={e => updateLine(i, 'product_id', e.target.value)} required>
                    <option value="">Select product</option>
                    {(products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                  </select>
                  <input type="number" value={line.quantity} onChange={e => updateLine(i, 'quantity', e.target.value)} placeholder="Qty" min="1" required />
                  {form.lines.length > 1 && (
                    <button type="button" className="icon-btn icon-btn--danger" onClick={() => removeLine(i)}><X size={14} /></button>
                  )}
                </div>
              ))}
              <button type="button" className="btn btn--ghost" onClick={addLine}><Plus size={14} /> Add Line</button>
              {error && <div className="form-error">{error}</div>}
              <div className="modal__footer">
                <button type="button" className="btn btn--secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  <Save size={15} /> {loading ? 'Saving...' : 'Create Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Reference</th><th>From</th><th>To</th><th>Products</th><th>Status</th><th>Date</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {transfers.length === 0 ? (
              <tr><td colSpan="8" className="data-table__empty">No transfers yet</td></tr>
            ) : transfers.map(t => (
              <tr key={t.id}>
                <td>#{t.id}</td>
                <td>{t.reference || '—'}</td>
                <td>{t.source_location?.warehouses?.name} / {t.source_location?.name}</td>
                <td>{t.destination_location?.warehouses?.name} / {t.destination_location?.name}</td>
                <td>{toArray(t.lines).map(l => `${l.products?.name || '?'} (${l.quantity})`).join(', ')}</td>
                <td><span className={`status-badge status-badge--${t.status === 'done' ? 'success' : t.status === 'cancelled' ? 'danger' : 'warning'}`}>{t.status}</span></td>
                <td>{new Date(t.created_at).toLocaleDateString()}</td>
                <td className="data-table__actions">
                  {t.status !== 'done' && t.status !== 'cancelled' && (
                    <>
                      <button className="icon-btn icon-btn--success" onClick={() => handleValidate(t.id)} title="Validate"><CheckCircle size={15} /></button>
                      <button className="icon-btn icon-btn--danger" onClick={() => handleCancel(t.id)} title="Cancel"><XCircle size={15} /></button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TransfersPage
