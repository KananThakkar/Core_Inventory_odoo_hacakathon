import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './AppLayout.css'

export default function AppLayout({ children, title }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [opsOpen, setOpsOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path
  const isSettingsActive = (path) => location.pathname.startsWith(path)

  return (
    <div className="app-layout">
      <header className="app-header">
        <nav className="app-nav">
          <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
            Dashboard
          </Link>
          <div className="nav-dropdown">
            <button
              className={`nav-link ${location.pathname.startsWith('/operations') ? 'active' : ''}`}
              onClick={() => setOpsOpen(!opsOpen)}
            >
              Operations ▾
            </button>
            {opsOpen && (
              <ul className="nav-submenu">
                <li><Link to="/operations/receipt" onClick={() => setOpsOpen(false)}>Receipt</Link></li>
                <li><Link to="/operations/delivery" onClick={() => setOpsOpen(false)}>Delivery</Link></li>
                <li><Link to="/operations/adjustment" onClick={() => setOpsOpen(false)}>Adjustment</Link></li>
              </ul>
            )}
          </div>
          <Link to="/stock" className={`nav-link ${isActive('/stock') ? 'active' : ''}`}>
            Stock
          </Link>
          <Link to="/move-history" className={`nav-link ${isActive('/move-history') ? 'active' : ''}`}>
            Move History
          </Link>
          <div className="nav-dropdown">
            <button
              className={`nav-link ${isSettingsActive('/warehouse') || isSettingsActive('/locations') ? 'active' : ''}`}
              onClick={() => setSettingsOpen(!settingsOpen)}
            >
              Settings ▾
            </button>
            {settingsOpen && (
              <ul className="nav-submenu">
                <li><Link to="/warehouse" onClick={() => setSettingsOpen(false)}>Warehouse</Link></li>
                <li><Link to="/locations" onClick={() => setSettingsOpen(false)}>Locations</Link></li>
              </ul>
            )}
          </div>
        </nav>
        <div className="header-right">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="search"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="user-icon-btn" onClick={handleLogout} title="Sign Out" aria-label="User menu">
            <span className="user-avatar">A</span>
          </button>
        </div>
      </header>

      <main className="app-main">
        {title && (
          <>
            <h1 className="page-title">{title}</h1>
            <hr className="page-divider" />
          </>
        )}
        {children}
      </main>
    </div>
  )
}
