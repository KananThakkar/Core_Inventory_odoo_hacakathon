// App router — defines all routes and wraps with AuthProvider
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import Login from './components/Login'
import Signup from './components/Signup'
import ForgotPassword from './components/ForgotPassword'

// Placeholder dashboard — will be replaced with real dashboard later
function Dashboard() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-page)]">
      <div className="bg-white border border-gray-200 rounded-xl p-12 shadow-sm text-center">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Inventory Dashboard</h1>
        <p className="text-gray-500">Welcome! You are logged in.</p>
        <button
          onClick={() => {
            localStorage.removeItem('user')
            localStorage.removeItem('access_token')
            window.location.href = '/login'
          }}
          className="mt-6 px-6 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors"
        >
          LOGOUT
        </button>
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
