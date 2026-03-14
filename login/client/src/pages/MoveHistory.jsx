import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'

function MoveHistory() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  if (!user) return null

  return (
    <AppLayout title="Move History">
      <p className="form-note">Display the history of In/Out stocks.</p>
      <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Coming soon.</p>
    </AppLayout>
  )
}

export default MoveHistory
