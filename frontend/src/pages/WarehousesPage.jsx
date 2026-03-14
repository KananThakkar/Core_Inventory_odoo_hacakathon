// Warehouses Page — CRUD with locations
import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, X, Save, MapPin } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import * as inventoryApi from '../services/inventoryApi'

function WarehousesPage() {
  const { warehouses, loadWarehouses } = useDashboard()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ name: '', short_code: '', address: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { loadWarehouses() }, [])

  const resetForm = () => {
    setForm({ name: '', short_code: '', address: '' })
    setEditId(null)
    setShowForm(false)
    setError('')
  }

  const handleEdit = (w) => {
    setForm({ name: w.name, short_code: w.short_code || '', address: w.address || '' })
    setEditId(w.id)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (editId) {
        await inventoryApi.updateWarehouse(editId, form)
      } else {
        await inventoryApi.createWarehouse(form)
      }
      resetForm()
      loadWarehouses()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save warehouse')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this warehouse and all its locations?')) return
    try {
      await inventoryApi.deleteWarehouse(id)
      loadWarehouses()
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed')
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Warehouses</h1>
          <p className="page-subtitle">Manage warehouse locations</p>
        </div>
        <button className="btn btn--primary" onClick={() => { resetForm(); setShowForm(true) }}>
          <Plus size={16} /> New Warehouse
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal__header">
              <h2>{editId ? 'Edit Warehouse' : 'New Warehouse'}</h2>
              <button className="modal__close" onClick={resetForm}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal__body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Warehouse Name *</label>
                  <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Short Code</label>
                  <input type="text" value={form.short_code} onChange={e => setForm({ ...form, short_code: e.target.value })} placeholder="e.g. WH1" />
                </div>
                <div className="form-group form-group--full">
                  <label>Address</label>
                  <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Warehouse address" />
                </div>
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

      <div className="warehouse-grid">
        {warehouses.length === 0 ? (
          <div className="empty-state">
            <MapPin size={48} />
            <h3>No warehouses yet</h3>
            <p>Create your first warehouse to start managing inventory locations.</p>
          </div>
        ) : warehouses.map(w => (
          <div key={w.id} className="warehouse-card">
            <div className="warehouse-card__header">
              <div>
                <h3 className="warehouse-card__name">{w.name}</h3>
                {w.short_code && <span className="warehouse-card__code">{w.short_code}</span>}
              </div>
              <div className="warehouse-card__actions">
                <button className="icon-btn" onClick={() => handleEdit(w)}><Edit2 size={14} /></button>
                <button className="icon-btn icon-btn--danger" onClick={() => handleDelete(w.id)}><Trash2 size={14} /></button>
              </div>
            </div>
            {w.address && <p className="warehouse-card__address">{w.address}</p>}
            <div className="warehouse-card__locations">
              <h4>Locations ({(w.locations || []).length})</h4>
              {(w.locations || []).map(l => (
                <div key={l.id} className="warehouse-card__location">
                  <MapPin size={12} />
                  <span>{l.name}</span>
                  <span className="warehouse-card__location-type">{l.location_type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default WarehousesPage
