// Settings Page — profile view with logout
import { User, LogOut, Mail, Shield } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function SettingsPage() {
  const { user, logout } = useAuth()

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your profile and account</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="card">
          <div className="card__header">
            <User size={18} />
            <h3>My Profile</h3>
          </div>
          <div className="card__body">
            <div className="profile-info">
              <div className="profile-info__avatar">
                <User size={32} />
              </div>
              <div className="profile-info__details">
                <div className="profile-info__row">
                  <Shield size={14} />
                  <span className="profile-info__label">Login ID</span>
                  <span className="profile-info__value">{user?.loginId || '—'}</span>
                </div>
                <div className="profile-info__row">
                  <Mail size={14} />
                  <span className="profile-info__label">Email</span>
                  <span className="profile-info__value">{user?.email || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card__header">
            <LogOut size={18} />
            <h3>Session</h3>
          </div>
          <div className="card__body">
            <p className="settings-desc">Sign out of your account. You will need to log in again to access the dashboard.</p>
            <button className="btn btn--danger" onClick={logout}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
