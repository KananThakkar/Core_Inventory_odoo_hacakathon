import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  if (!user) return null

  // Mock stats - can be replaced with API data later
  const receiptStats = { toReceive: 4, late: 1, operations: 6 }
  const deliveryStats = { toDeliver: 4, late: 1, waiting: 2, operations: 6 }

  return (
    <AppLayout title="Dashboard">
      <div className="dashboard-main">
        <div className="dashboard-cards">
          <div className="stat-card">
            <h3>Receipt</h3>
            <div className="stat-card-content">
              <button className="stat-btn">{receiptStats.toReceive} to receive</button>
              <div className="stat-details">
                <span>{receiptStats.late} Late</span>
                <span>{receiptStats.operations} operations</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <h3>Delivery</h3>
            <div className="stat-card-content">
              <button className="stat-btn">{deliveryStats.toDeliver} to Deliver</button>
              <div className="stat-details">
                <span>{deliveryStats.late} Late</span>
                <span>{deliveryStats.waiting} waiting</span>
                <span>{deliveryStats.operations} operations</span>
              </div>
            </div>
          </div>
        </div>

        <aside className="dashboard-legend">
          <h4>Legend</h4>
          <dl>
            <dt>Late:</dt>
            <dd>schedule date &lt; today&apos;s date</dd>
            <dt>Operations:</dt>
            <dd>schedule date &gt; today&apos;s date</dd>
            <dt>Waiting:</dt>
            <dd>Waiting for the stocks</dd>
          </dl>
        </aside>
      </div>
    </AppLayout>
  )
}

export default Dashboard
