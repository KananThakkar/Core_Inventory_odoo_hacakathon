// Products Page — full CRUD with inline forms
import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import * as inventoryApi from '../services/inventoryApi'

function ProductsPage() {
  const { products, locations, loadProducts, loadLocations } = useDashboard()
  const [showForm, setShowForm] = useState(false)
  const [showStockModal, setShowStockModal] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ name: '', sku: '', reorder_level: 0, unit_price: '', initial_stock: '', location_id: '' })
  const [stockForm, setStockForm] = useState({ product_id: null, location_id: '', quantity: 0 })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProducts()
    loadLocations()
  }, [])

  const resetForm = () => {
    setForm({ name: '', sku: '', reorder_level: 0, unit_price: '', initial_stock: '', location_id: '' })
    setEditId(null)
    setShowForm(false)
    setError('')
  }

  const handleEdit = (p) => {
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      reorder_level: p.reorder_level || 0,
      unit_price: p.unit_price ?? '',
      initial_stock: '',
      location_id: ''
    })
    setEditId(p.id)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // Build a clean payload — only send fields that the DB actually has
      const payload = {
        name: form.name,
        sku: form.sku,
        reorder_level: parseInt(form.reorder_level) || 0,
      }
      // Only include unit_price if it's been set (avoids crash if column doesn't exist yet)
      if (form.unit_price !== '' && form.unit_price !== undefined) {
        payload.unit_price = parseFloat(form.unit_price) || 0
      }

      if (editId) {
        await inventoryApi.updateProduct(editId, payload)
      } else {
        // For new products, also include stock info
        if (form.initial_stock) payload.initial_stock = form.initial_stock
        if (form.location_id) payload.location_id = form.location_id
        await inventoryApi.createProduct(payload)
      }
      resetForm()
      loadProducts()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return
    try {
      await inventoryApi.deleteProduct(id)
      loadProducts()
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed')
    }
  }

  const handleUpdateStock = (p) => {
    const stockItem = Array.isArray(p.stock) ? p.stock[0] : p.stock
    const locId = stockItem?.location_id || ''
    const currentQty = stockItem?.quantity || 0
    setStockForm({ product_id: p.id, location_id: locId, quantity: currentQty })
    setShowStockModal(true)
  }

  const handleStockSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await inventoryApi.createAdjustment({
        product_id: stockForm.product_id,
        location_id: stockForm.location_id,
        counted_quantity: Number(stockForm.quantity),
        reference: 'Manual update from Products Table'
      })
      setShowStockModal(false)
      loadProducts()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update stock')
    } finally {
      setLoading(false)
    }
  }

  const getTotalStock = (p) => {
    if (!p.stock) return 0
    if (Array.isArray(p.stock)) {
      return p.stock.reduce((sum, s) => sum + Number(s.quantity || 0), 0)
    }
    return Number(p.stock.quantity || 0)
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage your inventory products</p>
        </div>
        <button className="btn btn--primary" onClick={() => { resetForm(); setShowForm(true) }}>
          <Plus size={16} /> New Product
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal__header">
              <h2>{editId ? 'Edit Product' : 'New Product'}</h2>
              <button className="modal__close" onClick={resetForm}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal__body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>SKU Code *</label>
                  <input type="text" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Unit Price (₹)</label>
                  <input type="number" step="0.01" value={form.unit_price} onChange={e => setForm({ ...form, unit_price: e.target.value })} min="0" placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label>Reorder Level</label>
                  <input type="number" value={form.reorder_level} onChange={e => setForm({ ...form, reorder_level: parseInt(e.target.value) || 0 })} min="0" />
                </div>
                {!editId && (
                  <>
                    <div className="form-group">
                      <label>On-hand Quantity</label>
                      <input type="number" value={form.initial_stock} onChange={e => setForm({ ...form, initial_stock: e.target.value })} min="0" />
                    </div>
                    <div className="form-group">
                      <label>Stock Location</label>
                      <select value={form.location_id} onChange={e => setForm({ ...form, location_id: e.target.value })}>
                        <option value="">Select location</option>
                        {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
                      </select>
                      {(locations || []).length === 0 && (
                        <small style={{color: 'red'}}>Please create a Warehouse first to enable stock entry.</small>
                      )}
                    </div>
                  </>
                )}
              </div>
              {error && <div className="form-error">{error}</div>}
              <div className="modal__footer">
                <button type="button" className="btn btn--secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  <Save size={15} /> {loading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Update Modal */}
      {showStockModal && (
        <div className="modal-overlay" onClick={() => setShowStockModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal__header">
              <h2>Update Stock</h2>
              <button className="modal__close" onClick={() => setShowStockModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleStockSubmit} className="modal__body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Location *</label>
                  <select value={stockForm.location_id} onChange={e => setStockForm({ ...stockForm, location_id: e.target.value })} required>
                    <option value="">Select location</option>
                    {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>New Counted Quantity (On-hand) *</label>
                  <input type="number" value={stockForm.quantity} onChange={e => setStockForm({ ...stockForm, quantity: e.target.value })} required min="0" step="any" />
                </div>
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn--secondary" onClick={() => setShowStockModal(false)}>Cancel</button>
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  <Save size={15} /> {loading ? 'Saving...' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Per Unit Cost</th>
              <th>On-hand</th>
              <th>Free to use</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="6" className="data-table__empty">No products yet. Create your first product!</td></tr>
            ) : products.map((p) => {
              const totalStock = getTotalStock(p)
              return (
                <tr key={p.id}>
                  <td><code>{p.sku}</code></td>
                  <td className="data-table__name">{p.name}</td>
                  <td>₹{Number(p.unit_price || 0).toFixed(2)}</td>
                  <td className="data-table__qty">{totalStock}</td>
                  <td className="data-table__qty">{totalStock}</td>
                  <td className="data-table__actions" style={{ gap: '10px' }}>
                    <button className="btn btn--secondary" style={{ padding: '4px 8px', fontSize: '12px', minHeight: 'unset' }} onClick={() => handleUpdateStock(p)} title="Update Stock">Update Stock</button>
                    <button className="icon-btn" onClick={() => handleEdit(p)} title="Edit"><Edit2 size={14} /></button>
                    <button className="icon-btn icon-btn--danger" onClick={() => handleDelete(p.id)} title="Delete"><Trash2 size={14} /></button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ProductsPage
