// Products Page — full CRUD with inline forms
import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import * as inventoryApi from '../services/inventoryApi'

function ProductsPage() {
  const { products, categories, uom, locations, loadProducts, loadCategories, loadUom, loadLocations } = useDashboard()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ name: '', sku: '', category_id: '', uom_id: '', reorder_level: 0, initial_stock: '', location_id: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProducts()
    loadCategories()
    loadUom()
    loadLocations()
  }, [])

  const resetForm = () => {
    setForm({ name: '', sku: '', category_id: '', uom_id: '', reorder_level: 0, initial_stock: '', location_id: '' })
    setEditId(null)
    setShowForm(false)
    setError('')
  }

  const handleEdit = (p) => {
    setForm({ name: p.name, sku: p.sku, category_id: p.category_id || '', uom_id: p.uom_id || '', reorder_level: p.reorder_level || 0, initial_stock: '', location_id: '' })
    setEditId(p.id)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (editId) {
        await inventoryApi.updateProduct(editId, form)
      } else {
        await inventoryApi.createProduct(form)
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

  const getTotalStock = (p) => {
    return (p.stock || []).reduce((sum, s) => sum + Number(s.quantity || 0), 0)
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
                  <label>Category</label>
                  <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                    <option value="">Select category</option>
                    {(categories || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Unit of Measure</label>
                  <select value={form.uom_id} onChange={e => setForm({ ...form, uom_id: e.target.value })}>
                    <option value="">Select UOM</option>
                    {(uom || []).map(u => <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Reorder Level</label>
                  <input type="number" value={form.reorder_level} onChange={e => setForm({ ...form, reorder_level: parseInt(e.target.value) || 0 })} min="0" />
                </div>
                {!editId && (
                  <>
                    <div className="form-group">
                      <label>Initial Stock</label>
                      <input type="number" value={form.initial_stock} onChange={e => setForm({ ...form, initial_stock: e.target.value })} min="0" />
                    </div>
                    <div className="form-group">
                      <label>Stock Location</label>
                      <select value={form.location_id} onChange={e => setForm({ ...form, location_id: e.target.value })}>
                        <option value="">Select location</option>
                        {(locations || []).map(l => <option key={l.id} value={l.id}>{l.warehouses?.name} / {l.name}</option>)}
                      </select>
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

      {/* Products Table */}
      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Category</th>
              <th>UOM</th>
              <th>Stock</th>
              <th>Reorder Level</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="8" className="data-table__empty">No products yet. Create your first product!</td></tr>
            ) : products.map((p) => {
              const totalStock = getTotalStock(p)
              const isLow = totalStock <= (p.reorder_level || 0)
              return (
                <tr key={p.id}>
                  <td className="data-table__name">{p.name}</td>
                  <td><code>{p.sku}</code></td>
                  <td>{p.categories?.name || '—'}</td>
                  <td>{p.unit_of_measure?.symbol || p.unit_of_measure?.name || '—'}</td>
                  <td className="data-table__qty">{totalStock}</td>
                  <td>{p.reorder_level || 0}</td>
                  <td>
                    <span className={`status-badge ${totalStock === 0 ? 'status-badge--danger' : isLow ? 'status-badge--warning' : 'status-badge--success'}`}>
                      {totalStock === 0 ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  <td className="data-table__actions">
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
