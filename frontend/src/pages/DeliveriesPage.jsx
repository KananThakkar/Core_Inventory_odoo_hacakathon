// Deliveries Page — create and manage outgoing delivery orders
import { useEffect, useState } from 'react'
import { Plus, X, Save, CheckCircle, XCircle } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import * as inventoryApi from '../services/inventoryApi'
import { toArray } from '../utils/toArray'

function DeliveriesPage() {
  const { products, locations, loadProducts, loadLocations } = useDashboard()
  const [deliveries, setDeliveries] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ source_location_id: '', reference: '', lines: [{ product_id: '', quantity: '' }] })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadDeliveries = async () => {
    try {
      const { data } = await inventoryApi.fetchOperations({ type: 'delivery' })
      setDeliveries(data || [])
    } catch (e) { console.error(e) }
  }

  useEffect(() => { loadDeliveries(); loadProducts(); loadLocations() }, [])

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
    if (!form.source_location_id) return setError('Select source location')
    if (form.lines.some(l => !l.product_id || !l.quantity)) return setError('All lines must have product and quantity')
    setLoading(true)
    try {
      await inventoryApi.createDelivery(form)
      setShowForm(false)
      setForm({ source_location_id: '', reference: '', lines: [{ product_id: '', quantity: '' }] })
      loadDeliveries()
    } catch (err) { setError(err.response?.data?.error || 'Failed to create delivery') }
    finally { setLoading(false) }
  }

  const handleValidate = async (id) => {
    try { await inventoryApi.validateDelivery(id); loadDeliveries() }
    catch (err) { alert(err.response?.data?.error || 'Validation failed') }
  }

  const handleCancel = async (id) => {
    try { await inventoryApi.cancelOperation(id); loadDeliveries() }
    catch (err) { alert(err.response?.data?.error || 'Cancel failed') }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Delivery Orders</h1>
          <p className="page-subtitle">Manage outgoing shipments</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Delivery
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal modal--wide" onClick={e => e.stopPropagation()}>
            <div className="modal__header">
              <h2>Create Delivery Order</h2>
              <button className="modal__close" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal__body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Source Location *</label>
                  <select value={form.source_location_id} onChange={e => setForm({ ...form, source_location_id: e.target.value })} required>
                    <option value="">Select location</option>
                    {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Reference</label>
                  <input type="text" value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} placeholder="e.g. DO-001" />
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
                  <Save size={15} /> {loading ? 'Saving...' : 'Create Delivery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Reference</th><th>Source</th><th>Products</th><th>Status</th><th>Date</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {deliveries.length === 0 ? (
              <tr><td colSpan="7" className="data-table__empty">No delivery orders yet</td></tr>
            ) : deliveries.map(d => (
              <tr key={d.id}>
                <td>#{d.id}</td>
                <td>{d.reference || '—'}</td>
                <td>{d.source_location?.warehouses?.name} / {d.source_location?.name}</td>
                <td>{toArray(d.lines).map(l => `${l.products?.name || '?'} (${l.quantity})`).join(', ')}</td>
                <td><span className={`status-badge status-badge--${d.status === 'done' ? 'success' : d.status === 'cancelled' ? 'danger' : 'warning'}`}>{d.status}</span></td>
                <td>{new Date(d.created_at).toLocaleDateString()}</td>
                <td className="data-table__actions">
                  {d.status !== 'done' && d.status !== 'cancelled' && (
                    <>
                      <button className="icon-btn icon-btn--success" onClick={() => handleValidate(d.id)} title="Validate"><CheckCircle size={15} /></button>
                      <button className="icon-btn icon-btn--danger" onClick={() => handleCancel(d.id)} title="Cancel"><XCircle size={15} /></button>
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

export default DeliveriesPage
