import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgetPassword from './pages/ForgetPassword'
import Dashboard from './pages/Dashboard'
import Stock from './pages/Stock'
import Warehouse from './pages/Warehouse'
import Locations from './pages/Locations'
import MoveHistory from './pages/MoveHistory'
import OperationsPlaceholder from './pages/OperationsPlaceholder'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forget-password" element={<ForgetPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/stock" element={<Stock />} />
        <Route path="/warehouse" element={<Warehouse />} />
        <Route path="/locations" element={<Locations />} />
        <Route path="/move-history" element={<MoveHistory />} />
        <Route path="/operations/receipt" element={<OperationsPlaceholder title="Receipt" />} />
        <Route path="/operations/delivery" element={<OperationsPlaceholder title="Delivery" />} />
        <Route path="/operations/adjustment" element={<OperationsPlaceholder title="Adjustment" />} />
      </Routes>
    </Router>
  )
}

export default App
