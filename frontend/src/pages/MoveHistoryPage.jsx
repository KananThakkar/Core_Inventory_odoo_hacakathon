// Move History Page — stock ledger timeline
import { useEffect, useState } from 'react'
import { History } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'

function MoveHistoryPage() {
  const { moveHistory, loadMoveHistory, products, loadProducts } = useDashboard()
  const [filter, setFilter] = useState({ product_id: '' })

  useEffect(() => { loadMoveHistory(); loadProducts() }, [])

  const handleFilter = (product_id) => {
    setFilter({ product_id })
    loadMoveHistory({ product_id: product_id || undefined })
  }

  const moves = moveHistory.moves || []

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Move History</h1>
          <p className="page-subtitle">Complete stock movement ledger</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-bar__icon">
          <History size={16} />
          <span>Filter</span>
        </div>
        <div className="filter-bar__controls">
          <select
            value={filter.product_id}
            onChange={e => handleFilter(e.target.value)}
            className="filter-bar__select"
          >
            <option value="">All Products</option>
            {(products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
          </select>
        </div>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Operation</th>
              <th>Source</th>
              <th>Destination</th>
              <th>Quantity</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {moves.length === 0 ? (
              <tr><td colSpan="7" className="data-table__empty">No stock movements recorded yet</td></tr>
            ) : moves.map(m => (
              <tr key={m.id}>
                <td>#{m.id}</td>
                <td className="data-table__name">{m.products?.name || `Product #${m.product_id}`}</td>
                <td>
                  <span className="ops-table__type">
                    {m.operation?.operation_type || (m.source_location_id && m.destination_loaction_id ? 'Transfer' : m.destination_loaction_id ? 'Incoming' : 'Outgoing')}
                  </span>
                </td>
                <td>{m.source_location ? `${m.source_location.warehouses?.name || ''} / ${m.source_location.name}` : '—'}</td>
                <td>{m.destination_location ? `${m.destination_location.warehouses?.name || ''} / ${m.destination_location.name}` : '—'}</td>
                <td className="data-table__qty">{m.quantity}</td>
                <td>{m.move_date ? new Date(m.move_date).toLocaleString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="data-table-footer">
        <span>Total: {moveHistory.total || 0} moves</span>
      </div>
    </div>
  )
}

export default MoveHistoryPage
