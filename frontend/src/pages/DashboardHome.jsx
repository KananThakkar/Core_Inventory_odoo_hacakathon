// Dashboard Home page — main view with KPIs, filters, operations table, and charts
import { useEffect } from 'react'
import { useDashboard } from '../context/DashboardContext'
import KpiCards from '../components/dashboard/KpiCards'
import FilterBar from '../components/dashboard/FilterBar'
import OperationsTable from '../components/dashboard/OperationsTable'
import AnalyticsCharts from '../components/dashboard/AnalyticsCharts'

function DashboardHome() {
  const { loadSummary, loadOperations, loadAnalytics, loadWarehouses, loadCategories } = useDashboard()

  useEffect(() => {
    loadSummary()
    loadOperations()
    loadAnalytics()
    loadWarehouses()
    loadCategories()
  }, [])

  return (
    <div className="dashboard-home">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Inventory overview and operations</p>
      </div>

      <KpiCards />
      <FilterBar />
      <OperationsTable />
      <AnalyticsCharts />
    </div>
  )
}

export default DashboardHome
