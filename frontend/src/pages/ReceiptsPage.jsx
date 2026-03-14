// Receipts Page — create and manage incoming stock receipts
import { useEffect, useState } from 'react'
import { Plus, X, Save, CheckCircle, XCircle } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import * as inventoryApi from '../services/inventoryApi'
import { toArray } from '../utils/toArray'

function ReceiptsPage() {
  const { products, locations, loadProducts, loadLocations } = useDashboard()
  const [receipts, setReceipts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ destination_location_id: '', reference: '', lines: [{ product_id: '', quantity: '' }] })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadReceipts = async () => {
    try {
      const { data } = await inventoryApi.fetchOperations({ type: 'receipt' })
      setReceipts(data || [])
    } catch (e) { console.error(e) }
  }

  useEffect(() => { loadReceipts(); loadProducts(); loadLocations() }, [])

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
    if (!form.destination_location_id) return setError('Select destination location')
    if (form.lines.some(l => !l.product_id || !l.quantity)) return setError('All lines must have product and quantity')
    setLoading(true)
    try {
      await inventoryApi.createReceipt(form)
      setShowForm(false)
      setForm({ destination_location_id: '', reference: '', lines: [{ product_id: '', quantity: '' }] })
      loadReceipts()
    } catch (err) { setError(err.response?.data?.error || 'Failed to create receipt') }
    finally { setLoading(false) }
  }

  const handleValidate = async (id) => {
    try { await inventoryApi.validateReceipt(id); loadReceipts() }
    catch (err) { alert(err.response?.data?.error || 'Validation failed') }
  }

  const handleCancel = async (id) => {
    try { await inventoryApi.cancelOperation(id); loadReceipts() }
    catch (err) { alert(err.response?.data?.error || 'Cancel failed') }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Receipts</h1>
          <p className="page-subtitle">Manage incoming stock from vendors</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Receipt
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal modal--wide" onClick={e => e.stopPropagation()}>
            <div className="modal__header">
              <h2>Create Receipt</h2>
              <button className="modal__close" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal__body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Destination Location *</label>
                  <select value={form.destination_location_id} onChange={e => setForm({ ...form, destination_location_id: e.target.value })} required>
                    <option value="">Select location</option>
                    {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Reference</label>
                  <input type="text" value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} placeholder="e.g. PO-001" />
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
                  <Save size={15} /> {loading ? 'Saving...' : 'Create Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Reference</th><th>Destination</th><th>Products</th><th>Status</th><th>Date</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {receipts.length === 0 ? (
              <tr><td colSpan="7" className="data-table__empty">No receipts yet</td></tr>
            ) : receipts.map(r => (
              <tr key={r.id}>
                <td>#{r.id}</td>
                <td>{r.reference || '—'}</td>
                <td>{r.destination_location?.warehouses?.name} / {r.destination_location?.name}</td>
                <td>{toArray(r.lines).map(l => `${l.products?.name || '?'} (${l.quantity})`).join(', ')}</td>
                <td><span className={`status-badge status-badge--${r.status === 'done' ? 'success' : r.status === 'cancelled' ? 'danger' : 'warning'}`}>{r.status}</span></td>
                <td>{new Date(r.created_at).toLocaleDateString()}</td>
                <td className="data-table__actions">
                  {r.status !== 'done' && r.status !== 'cancelled' && (
                    <>
                      <button className="icon-btn icon-btn--success" onClick={() => handleValidate(r.id)} title="Validate"><CheckCircle size={15} /></button>
                      <button className="icon-btn icon-btn--danger" onClick={() => handleCancel(r.id)} title="Cancel"><XCircle size={15} /></button>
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

export default ReceiptsPage
