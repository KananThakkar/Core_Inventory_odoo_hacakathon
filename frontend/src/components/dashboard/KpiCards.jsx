// KPI summary cards for the dashboard
import { Package, AlertTriangle, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight } from 'lucide-react'
import { useDashboard } from '../../context/DashboardContext'

const kpiConfig = [
  { key: 'totalProducts', label: 'Total Products', icon: Package, color: '#6366f1', bg: '#eef2ff' },
  { key: 'lowStockCount', label: 'Low / Out of Stock', icon: AlertTriangle, color: '#ef4444', bg: '#fef2f2' },
  { key: 'pendingReceipts', label: 'Pending Receipts', icon: ArrowDownToLine, color: '#10b981', bg: '#ecfdf5' },
  { key: 'pendingDeliveries', label: 'Pending Deliveries', icon: ArrowUpFromLine, color: '#f59e0b', bg: '#fffbeb' },
  { key: 'scheduledTransfers', label: 'Scheduled Transfers', icon: ArrowLeftRight, color: '#8b5cf6', bg: '#f5f3ff' },
]

function KpiCards() {
  const { summary, loading } = useDashboard()

  return (
    <div className="kpi-grid">
      {kpiConfig.map(({ key, label, icon: Icon, color, bg }) => (
        <div key={key} className="kpi-card" style={{ '--kpi-color': color, '--kpi-bg': bg }}>
          <div className="kpi-card__icon" style={{ background: bg }}>
            <Icon size={22} style={{ color }} />
          </div>
          <div className="kpi-card__content">
            <p className="kpi-card__label">{label}</p>
            <h3 className="kpi-card__value">
              {loading.summary ? '—' : summary[key] ?? 0}
            </h3>
          </div>
        </div>
      ))}
    </div>
  )
}

export default KpiCards
