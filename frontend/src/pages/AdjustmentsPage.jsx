// Adjustments Page — inventory adjustments when physical count differs from system
import { useEffect, useState } from 'react'
import { Scale, Save } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import * as inventoryApi from '../services/inventoryApi'
import { toArray } from '../utils/toArray'

function AdjustmentsPage() {
  const { products, locations, loadProducts, loadLocations } = useDashboard()
  const [adjustments, setAdjustments] = useState([])
  const [form, setForm] = useState({ product_id: '', location_id: '', counted_quantity: '', reference: '' })
  const [currentStock, setCurrentStock] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const loadAdjustments = async () => {
    try {
      const { data } = await inventoryApi.fetchOperations({ type: 'adjustment' })
      setAdjustments(data || [])
    } catch (e) { console.error(e) }
  }

  useEffect(() => { loadAdjustments(); loadProducts(); loadLocations() }, [])

  // When product + location are selected, find current stock
  useEffect(() => {
    if (form.product_id && form.location_id) {
      const product = products.find(p => p.id == form.product_id)
      if (product) {
        const stockEntry = toArray(product.stock).find(s => s.location_id == form.location_id)
        setCurrentStock(stockEntry ? Number(stockEntry.quantity) : 0)
      }
    } else {
      setCurrentStock(null)
    }
  }, [form.product_id, form.location_id, products])

  const diff = currentStock !== null && form.counted_quantity !== ''
    ? parseFloat(form.counted_quantity) - currentStock
    : null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.product_id || !form.location_id || form.counted_quantity === '') {
      return setError('All fields are required')
    }
    setLoading(true)
    try {
      const { data } = await inventoryApi.createAdjustment(form)
      setSuccess(`Adjustment applied: ${data.previous_quantity} → ${data.counted_quantity} (${data.adjustment >= 0 ? '+' : ''}${data.adjustment})`)
      setForm({ product_id: '', location_id: '', counted_quantity: '', reference: '' })
      loadAdjustments()
      loadProducts()
    } catch (err) { setError(err.response?.data?.error || 'Adjustment failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory Adjustments</h1>
          <p className="page-subtitle">Correct stock when physical count differs from system records</p>
        </div>
      </div>

      {/* Adjustment Form */}
      <div className="card">
        <div className="card__header">
          <Scale size={18} />
          <h3>New Adjustment</h3>
        </div>
        <form onSubmit={handleSubmit} className="card__body">
          <div className="form-grid">
            <div className="form-group">
              <label>Product *</label>
              <select value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })} required>
                <option value="">Select product</option>
                {(products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Location *</label>
              <select value={form.location_id} onChange={e => setForm({ ...form, location_id: e.target.value })} required>
                <option value="">Select location</option>
                {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Physical Count *</label>
              <input type="number" value={form.counted_quantity} onChange={e => setForm({ ...form, counted_quantity: e.target.value })} min="0" required />
            </div>
            <div className="form-group">
              <label>Reference</label>
              <input type="text" value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} placeholder="e.g. Physical Count March 2026" />
            </div>
          </div>

          {currentStock !== null && (
            <div className="adjustment-preview">
              <div className="adjustment-preview__item">
                <span className="adjustment-preview__label">System Stock</span>
                <span className="adjustment-preview__value">{currentStock}</span>
              </div>
              <div className="adjustment-preview__item">
                <span className="adjustment-preview__label">Physical Count</span>
                <span className="adjustment-preview__value">{form.counted_quantity || '—'}</span>
              </div>
              {diff !== null && (
                <div className="adjustment-preview__item">
                  <span className="adjustment-preview__label">Difference</span>
                  <span className={`adjustment-preview__value ${diff > 0 ? 'text-success' : diff < 0 ? 'text-danger' : ''}`}>
                    {diff >= 0 ? '+' : ''}{diff}
                  </span>
                </div>
              )}
            </div>
          )}

          {error && <div className="form-error">{error}</div>}
          {success && <div className="form-success">{success}</div>}

          <div className="form-actions">
            <button type="submit" className="btn btn--primary" disabled={loading}>
              <Save size={15} /> {loading ? 'Applying...' : 'Apply Adjustment'}
            </button>
          </div>
        </form>
      </div>

      {/* Adjustment History */}
      <div className="data-table-wrapper" style={{ marginTop: '1.5rem' }}>
        <h3 className="data-table-title">Adjustment History</h3>
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Reference</th><th>Products</th><th>Qty Adjusted</th><th>Date</th></tr>
          </thead>
          <tbody>
            {adjustments.length === 0 ? (
              <tr><td colSpan="5" className="data-table__empty">No adjustments yet</td></tr>
            ) : adjustments.map(a => (
              <tr key={a.id}>
                <td>#{a.id}</td>
                <td>{a.reference || '—'}</td>
                <td>{toArray(a.lines).map(l => l.products?.name || '?').join(', ')}</td>
                <td>{toArray(a.lines).map(l => l.quantity).join(', ')}</td>
                <td>{new Date(a.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdjustmentsPage
