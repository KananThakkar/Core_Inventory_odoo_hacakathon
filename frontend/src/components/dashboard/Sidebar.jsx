// Sidebar navigation for the dashboard
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Package, Truck, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight,
  ClipboardCheck, History, Warehouse, Settings, ChevronDown, ChevronRight, Menu, X
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Products', icon: Package, path: '/dashboard/products' },
  {
    label: 'Operations', icon: Truck, children: [
      { label: 'Receipts', icon: ArrowDownToLine, path: '/dashboard/receipts' },
      { label: 'Delivery Orders', icon: ArrowUpFromLine, path: '/dashboard/deliveries' },
      { label: 'Internal Transfers', icon: ArrowLeftRight, path: '/dashboard/transfers' },
      { label: 'Adjustments', icon: ClipboardCheck, path: '/dashboard/adjustments' },
    ]
  },
  { label: 'Move History', icon: History, path: '/dashboard/move-history' },
  { label: 'Warehouses', icon: Warehouse, path: '/dashboard/warehouses' },
  { label: 'Settings', icon: Settings, path: '/dashboard/settings' },
]

function Sidebar({ collapsed, onToggle }) {
  const [operationsOpen, setOperationsOpen] = useState(true)
  const location = useLocation()

  const isOperationsActive = location.pathname.startsWith('/dashboard/receipts') ||
    location.pathname.startsWith('/dashboard/deliveries') ||
    location.pathname.startsWith('/dashboard/transfers') ||
    location.pathname.startsWith('/dashboard/adjustments')

  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && (
        <div className="sidebar-overlay" onClick={onToggle} />
      )}

      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
        {/* Logo */}
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <div className="sidebar__logo-icon">CI</div>
            <span className="sidebar__logo-text">CoreInventory</span>
          </div>
          <button className="sidebar__toggle" onClick={onToggle}>
            {collapsed ? <Menu size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar__nav">
          {navItems.map((item) => {
            if (item.children) {
              return (
                <div key={item.label} className="sidebar__group">
                  <button
                    className={`sidebar__link sidebar__link--parent ${isOperationsActive ? 'sidebar__link--active' : ''}`}
                    onClick={() => setOperationsOpen(!operationsOpen)}
                  >
                    <item.icon size={18} className="sidebar__icon" />
                    <span className="sidebar__label">{item.label}</span>
                    {operationsOpen ? <ChevronDown size={14} className="sidebar__chevron" /> : <ChevronRight size={14} className="sidebar__chevron" />}
                  </button>
                  {operationsOpen && (
                    <div className="sidebar__children">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          className={({ isActive }) => `sidebar__link sidebar__link--child ${isActive ? 'sidebar__link--active' : ''}`}
                        >
                          <child.icon size={15} className="sidebar__icon" />
                          <span className="sidebar__label">{child.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            }
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
              >
                <item.icon size={18} className="sidebar__icon" />
                <span className="sidebar__label">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar
