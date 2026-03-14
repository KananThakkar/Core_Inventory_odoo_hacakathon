import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'

function OperationsPlaceholder({ title = 'Operations' }) {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  if (!user) return null
  return (
    <AppLayout title={title}>
      <p className="form-note">Operation submenu page.</p>
      <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Coming soon.</p>
    </AppLayout>
  )
}

export default OperationsPlaceholder
