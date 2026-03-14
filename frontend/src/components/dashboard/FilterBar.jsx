// Filter bar for the dashboard — drives data refresh
import { useEffect } from 'react'
import { Search, Filter } from 'lucide-react'
import { useDashboard } from '../../context/DashboardContext'

function FilterBar() {
  const { filters, setFilters, warehouses, categories, loadOperations, loadSummary, loadAnalytics } = useDashboard()

  // When filters change, reload data
  useEffect(() => {
    const timer = setTimeout(() => {
      loadOperations(filters)
    }, 300)
    return () => clearTimeout(timer)
  }, [filters, loadOperations])

  const handleChange = (field, value) => {
    setFilters({ [field]: value })
  }

  const clearFilters = () => {
    setFilters({ type: '', status: '', warehouse_id: '', category_id: '', sku: '' })
  }

  const hasActiveFilters = Object.values(filters).some(v => v !== '')

  return (
    <div className="filter-bar">
      <div className="filter-bar__icon">
        <Filter size={16} />
        <span>Filters</span>
      </div>

      <div className="filter-bar__controls">
        <select
          value={filters.type}
          onChange={(e) => handleChange('type', e.target.value)}
          className="filter-bar__select"
        >
          <option value="">All Types</option>
          <option value="receipt">Receipts</option>
          <option value="delivery">Deliveries</option>
          <option value="transfer">Transfers</option>
          <option value="adjustment">Adjustments</option>
        </select>

        <select
          value={filters.status}
          onChange={(e) => handleChange('status', e.target.value)}
          className="filter-bar__select"
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="waiting">Waiting</option>
          <option value="ready">Ready</option>
          <option value="done">Done</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={filters.warehouse_id}
          onChange={(e) => handleChange('warehouse_id', e.target.value)}
          className="filter-bar__select"
        >
          <option value="">All Warehouses</option>
          {(warehouses || []).map(w => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>

        <div className="filter-bar__search">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search SKU or product..."
            value={filters.sku}
            onChange={(e) => handleChange('sku', e.target.value)}
            className="filter-bar__search-input"
          />
        </div>

        {hasActiveFilters && (
          <button className="filter-bar__clear" onClick={clearFilters}>
            Clear
          </button>
        )}
      </div>
    </div>
  )
}

export default FilterBar
