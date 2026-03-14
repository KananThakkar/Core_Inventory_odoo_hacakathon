// Operations table for the main dashboard
import { Eye, CheckCircle, XCircle } from 'lucide-react'
import { useDashboard } from '../../context/DashboardContext'
import * as inventoryApi from '../../services/inventoryApi'
import { toArray } from '../../utils/toArray'

const typeLabels = { receipt: 'Receipt', delivery: 'Delivery', transfer: 'Transfer', adjustment: 'Adjustment' }
const statusColors = {
  draft: '#6b7280', waiting: '#f59e0b', ready: '#3b82f6',
  done: '#10b981', cancelled: '#ef4444',
}

function OperationsTable() {
  const { operations, loading, refreshDashboard } = useDashboard()

  const handleValidate = async (op) => {
    try {
      if (op.operation_type === 'receipt') await inventoryApi.validateReceipt(op.id)
      else if (op.operation_type === 'delivery') await inventoryApi.validateDelivery(op.id)
      else if (op.operation_type === 'transfer') await inventoryApi.validateTransfer(op.id)
      await refreshDashboard()
    } catch (e) {
      alert(e.response?.data?.error || 'Validation failed')
    }
  }

  const handleCancel = async (op) => {
    try {
      await inventoryApi.cancelOperation(op.id)
      await refreshDashboard()
    } catch (e) {
      alert(e.response?.data?.error || 'Cancel failed')
    }
  }

  const getProductNames = (op) => {
    return toArray(op.lines).map(l => l.products?.name || `Product #${l.product_id}`).join(', ') || '—'
  }

  const getWarehouse = (op) => {
    if (op.destination_location?.warehouses?.name) return op.destination_location.warehouses.name
    if (op.source_location?.warehouses?.name) return op.source_location.warehouses.name
    return '—'
  }

  const getTotalQty = (op) => {
    return toArray(op.lines).reduce((sum, l) => sum + Number(l.quantity || 0), 0)
  }

  return (
    <div className="ops-table-wrapper">
      <div className="ops-table-header">
        <h3>Inventory Operations</h3>
      </div>
      <div className="ops-table-scroll">
        <table className="ops-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Products</th>
              <th>Warehouse</th>
              <th>Qty</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading.operations ? (
              <tr><td colSpan="8" className="ops-table__loading">Loading...</td></tr>
            ) : operations.length === 0 ? (
              <tr><td colSpan="8" className="ops-table__empty">No operations found</td></tr>
            ) : (
              operations.map((op) => (
                <tr key={op.id}>
                  <td className="ops-table__id">#{op.id}</td>
                  <td>
                    <span className="ops-table__type">{typeLabels[op.operation_type] || op.operation_type}</span>
                  </td>
                  <td className="ops-table__products">{getProductNames(op)}</td>
                  <td>{getWarehouse(op)}</td>
                  <td className="ops-table__qty">{getTotalQty(op)}</td>
                  <td>
                    <span className="ops-table__status" style={{ '--status-color': statusColors[op.status] || '#6b7280' }}>
                      {op.status}
                    </span>
                  </td>
                  <td className="ops-table__date">{new Date(op.created_at).toLocaleDateString()}</td>
                  <td className="ops-table__actions">
                    {op.status !== 'done' && op.status !== 'cancelled' && op.operation_type !== 'adjustment' && (
                      <>
                        <button className="ops-table__btn ops-table__btn--validate" onClick={() => handleValidate(op)} title="Validate">
                          <CheckCircle size={15} />
                        </button>
                        <button className="ops-table__btn ops-table__btn--cancel" onClick={() => handleCancel(op)} title="Cancel">
                          <XCircle size={15} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default OperationsTable
