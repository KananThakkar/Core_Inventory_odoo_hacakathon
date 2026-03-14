import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import './Stock.css'

const API = 'http://localhost:5000/api/stock'

function Stock() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetch(API)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [user, navigate])

  const handleChange = (id, field, value) => {
    setProducts(products.map((p) =>
      p.id === id ? { ...p, [field]: field === 'per_unit_cost' ? (parseFloat(value) || 0) : (field.includes('hand') || field.includes('use') ? (parseInt(value, 10) || 0) : value) } : p
    ))
  }

  const saveProduct = (id) => {
    const p = products.find((x) => x.id === id)
    if (!p) return
    fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: p.name,
        per_unit_cost: Number(p.per_unit_cost),
        on_hand: parseInt(p.on_hand, 10) || 0,
        free_to_use: parseInt(p.free_to_use, 10) || 0,
      }),
    }).catch(() => {})
  }

  if (!user) return null

  return (
    <AppLayout title="Stock">
      <p className="stock-note">This page contains the warehouse details & location.</p>

      {loading ? (
        <p className="stock-loading">Loading...</p>
      ) : (
        <table className="stock-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>per unit cost</th>
              <th>On hand</th>
              <th>Free to Use</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => handleChange(p.id, 'name', e.target.value)}
                    onBlur={() => saveProduct(p.id)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={p.per_unit_cost}
                    onChange={(e) => handleChange(p.id, 'per_unit_cost', parseFloat(e.target.value) || 0)}
                    onBlur={() => saveProduct(p.id)}
                  />
                  {' Rs'}
                </td>
                <td>
                  <input
                    type="number"
                    value={p.on_hand}
                    onChange={(e) => handleChange(p.id, 'on_hand', parseInt(e.target.value, 10) || 0)}
                    onBlur={() => saveProduct(p.id)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={p.free_to_use}
                    onChange={(e) => handleChange(p.id, 'free_to_use', parseInt(e.target.value, 10) || 0)}
                    onBlur={() => saveProduct(p.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="stock-footer">User must be able to update the stock from here.</p>
    </AppLayout>
  )
}

export default Stock
