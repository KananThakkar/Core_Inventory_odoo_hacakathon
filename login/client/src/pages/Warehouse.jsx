import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import './FormPage.css'

const API = 'http://localhost:5000/api/warehouses'

function Warehouse() {
  const navigate = useNavigate()
  const [warehouses, setWarehouses] = useState([])
  const [form, setForm] = useState({ name: '', short_code: '', address: '' })
  const [editingId, setEditingId] = useState(null)
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetch(API)
      .then((res) => res.json())
      .then((data) => setWarehouses(Array.isArray(data) ? data : []))
      .catch(() => setWarehouses([]))
  }, [user, navigate])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.short_code) return
    if (editingId) {
      fetch(`${API}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
        .then((res) => res.json())
        .then(() => {
          setWarehouses(warehouses.map((w) => (w.id === editingId ? { ...w, ...form } : w)))
          setForm({ name: '', short_code: '', address: '' })
          setEditingId(null)
        })
        .catch(() => {})
    } else {
      fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
        .then((res) => res.json())
        .then((data) => {
          setWarehouses([...warehouses, data])
          setForm({ name: '', short_code: '', address: '' })
        })
        .catch(() => {})
    }
  }

  const handleEdit = (w) => {
    setForm({ name: w.name, short_code: w.short_code, address: w.address || '' })
    setEditingId(w.id)
  }

  if (!user) return null

  return (
    <AppLayout title="Warehouse">
      <p className="form-note">This page contains the warehouse details & location.</p>

      <form onSubmit={handleSubmit} className="form-page-form">
        <div className="form-group">
          <label>Name:</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Warehouse name"
          />
        </div>
        <div className="form-group">
          <label>Short Code:</label>
          <input
            value={form.short_code}
            onChange={(e) => setForm({ ...form, short_code: e.target.value })}
            placeholder="e.g. WH"
          />
        </div>
        <div className="form-group">
          <label>Address:</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Warehouse address"
          />
        </div>
        <button type="submit" className="btn-submit">
          {editingId ? 'Update' : 'Add'} Warehouse
        </button>
      </form>

      {warehouses.length > 0 && (
        <table className="form-list-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Short Code</th>
              <th>Address</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {warehouses.map((w) => (
              <tr key={w.id}>
                <td>{w.name}</td>
                <td>{w.short_code}</td>
                <td>{w.address || '-'}</td>
                <td>
                  <button type="button" className="btn-edit" onClick={() => handleEdit(w)}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AppLayout>
  )
}

export default Warehouse
