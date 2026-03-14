// Dashboard Layout — shell with sidebar, topbar, and <Outlet /> for dynamic content
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { DashboardProvider } from '../../context/DashboardContext'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <DashboardProvider>
      <div className={`dashboard-shell ${sidebarCollapsed ? 'dashboard-shell--collapsed' : ''}`}>
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <div className="dashboard-main">
          <TopBar onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
          <main className="dashboard-content">
            <Outlet />
          </main>
        </div>
      </div>
    </DashboardProvider>
  )
}

export default DashboardLayout
