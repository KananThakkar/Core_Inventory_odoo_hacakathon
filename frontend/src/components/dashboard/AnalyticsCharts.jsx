// Analytics Charts for the dashboard
import { useDashboard } from '../../context/DashboardContext'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

function AnalyticsCharts() {
  const { analytics } = useDashboard()

  const inOutData = [
    { name: 'Incoming (Receipts)', value: analytics.incomingVsOutgoing?.incoming || 0 },
    { name: 'Outgoing (Deliveries)', value: analytics.incomingVsOutgoing?.outgoing || 0 },
  ]

  const warehouseData = analytics.warehouseDistribution || []

  return (
    <div className="analytics-grid">
      {/* Warehouse Stock Distribution */}
      <div className="analytics-card">
        <h4 className="analytics-card__title">Warehouse Stock Distribution</h4>
        {warehouseData.length === 0 ? (
          <div className="analytics-card__empty">No warehouse data available</div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={warehouseData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                dataKey="total"
                nameKey="name"
                paddingAngle={3}
              >
                {warehouseData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Incoming vs Outgoing */}
      <div className="analytics-card">
        <h4 className="analytics-card__title">Incoming vs Outgoing</h4>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={inOutData} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {inOutData.map((_, i) => (
                <Cell key={i} fill={i === 0 ? '#10b981' : '#f59e0b'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default AnalyticsCharts
