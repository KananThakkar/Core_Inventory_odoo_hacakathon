import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import './FormPage.css'

const LOCATIONS_API = 'http://localhost:5000/api/locations'
const WAREHOUSES_API = 'http://localhost:5000/api/warehouses'

function Locations() {
  const navigate = useNavigate()
  const [locations, setLocations] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [form, setForm] = useState({ name: '', short_code: '', warehouse_id: '' })
  const [editingId, setEditingId] = useState(null)
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    Promise.all([fetch(LOCATIONS_API).then((r) => r.json()), fetch(WAREHOUSES_API).then((r) => r.json())])
      .then(([locData, whData]) => {
        setLocations(Array.isArray(locData) ? locData : [])
        setWarehouses(Array.isArray(whData) ? whData : [])
        if (whData?.length && !form.warehouse_id) {
          setForm((f) => ({ ...f, warehouse_id: String(whData[0].id) }))
        }
      })
      .catch(() => {})
  }, [user, navigate])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.short_code || !form.warehouse_id) return
    const payload = { ...form, warehouse_id: parseInt(form.warehouse_id, 10) }
    if (editingId) {
      fetch(`${LOCATIONS_API}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json())
        .then(() => {
          setLocations(
            locations.map((l) =>
              l.id === editingId ? { ...l, ...payload, warehouse_name: warehouses.find((w) => w.id === payload.warehouse_id)?.name } : l
            )
          )
          setForm({ name: '', short_code: '', warehouse_id: warehouses[0]?.id ? String(warehouses[0].id) : '' })
          setEditingId(null)
        })
        .catch(() => {})
    } else {
      fetch(LOCATIONS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json())
        .then((data) => {
          const wh = warehouses.find((w) => w.id === payload.warehouse_id)
          setLocations([...locations, { ...data, warehouse_name: wh?.name }])
          setForm({ name: '', short_code: '', warehouse_id: warehouses[0]?.id ? String(warehouses[0].id) : '' })
        })
        .catch(() => {})
    }
  }

  const handleEdit = (l) => {
    setForm({ name: l.name, short_code: l.short_code, warehouse_id: String(l.warehouse_id) })
    setEditingId(l.id)
  }

  if (!user) return null

  return (
    <AppLayout title="Location">
      <p className="form-note">This holds the multiple locations of warehouse, rooms etc..</p>

      <form onSubmit={handleSubmit} className="form-page-form">
        <div className="form-group">
          <label>Name:</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Location name"
          />
        </div>
        <div className="form-group">
          <label>Short Code:</label>
          <input
            value={form.short_code}
            onChange={(e) => setForm({ ...form, short_code: e.target.value })}
            placeholder="e.g. LOC1"
          />
        </div>
        <div className="form-group">
          <label>Warehouse:</label>
          <select
            value={form.warehouse_id}
            onChange={(e) => setForm({ ...form, warehouse_id: e.target.value })}
          >
            <option value="">Select warehouse</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.short_code} - {w.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-submit">
          {editingId ? 'Update' : 'Add'} Location
        </button>
      </form>

      {locations.length > 0 && (
        <table className="form-list-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Short Code</th>
              <th>Warehouse</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {locations.map((l) => (
              <tr key={l.id}>
                <td>{l.name}</td>
                <td>{l.short_code}</td>
                <td>{l.warehouse_name || l.warehouse_code || '-'}</td>
                <td>
                  <button type="button" className="btn-edit" onClick={() => handleEdit(l)}>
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

export default Locations
