// App router — defines all routes and wraps with AuthProvider
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import Login from './components/Login'
import Signup from './components/Signup'
import ForgotPassword from './components/ForgotPassword'
import DashboardLayout from './components/dashboard/DashboardLayout'
import DashboardHome from './pages/DashboardHome'
import ProductsPage from './pages/ProductsPage'
import ReceiptsPage from './pages/ReceiptsPage'
import DeliveriesPage from './pages/DeliveriesPage'
import TransfersPage from './pages/TransfersPage'
import AdjustmentsPage from './pages/AdjustmentsPage'
import MoveHistoryPage from './pages/MoveHistoryPage'
import WarehousesPage from './pages/WarehousesPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Dashboard with nested routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="receipts" element={<ReceiptsPage />} />
            <Route path="deliveries" element={<DeliveriesPage />} />
            <Route path="transfers" element={<TransfersPage />} />
            <Route path="adjustments" element={<AdjustmentsPage />} />
            <Route path="move-history" element={<MoveHistoryPage />} />
            <Route path="warehouses" element={<WarehousesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
