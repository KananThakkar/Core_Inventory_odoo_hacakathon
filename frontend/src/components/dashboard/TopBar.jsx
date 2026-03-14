// Top navigation bar for the dashboard
import { useState, useRef, useEffect } from 'react'
import { Bell, User, LogOut, Search, Menu } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useDashboard } from '../../context/DashboardContext'

function TopBar({ onMenuToggle }) {
  const { user, logout } = useAuth()
  const { summary } = useDashboard()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const alerts = summary?.alerts || []

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button className="topbar__menu-btn" onClick={onMenuToggle}>
          <Menu size={20} />
        </button>
        <div className="topbar__search">
          <Search size={16} className="topbar__search-icon" />
          <input type="text" placeholder="Search inventory..." className="topbar__search-input" />
        </div>
      </div>

      <div className="topbar__right">
        {/* Notification bell */}
        <div ref={notifRef} className="topbar__dropdown-wrapper">
          <button className="topbar__icon-btn" onClick={() => setShowNotifications(!showNotifications)}>
            <Bell size={19} />
            {alerts.length > 0 && <span className="topbar__badge">{alerts.length}</span>}
          </button>
          {showNotifications && (
            <div className="topbar__dropdown topbar__dropdown--notifications">
              <div className="topbar__dropdown-header">Alerts</div>
              {alerts.length === 0 ? (
                <div className="topbar__dropdown-empty">No alerts</div>
              ) : (
                alerts.map((alert, i) => (
                  <div key={i} className={`topbar__alert topbar__alert--${alert.type}`}>
                    <span className="topbar__alert-dot" />
                    <span>{alert.message}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} className="topbar__dropdown-wrapper">
          <button className="topbar__icon-btn topbar__profile-btn" onClick={() => setShowProfile(!showProfile)}>
            <User size={19} />
            <span className="topbar__username">{user?.loginId || 'User'}</span>
          </button>
          {showProfile && (
            <div className="topbar__dropdown topbar__dropdown--profile">
              <div className="topbar__dropdown-header">My Account</div>
              <div className="topbar__profile-info">
                <p className="topbar__profile-email">{user?.email}</p>
              </div>
              <button className="topbar__logout-btn" onClick={logout}>
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default TopBar
