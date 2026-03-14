// Auth context — provides login/signup/logout/password-reset to the entire app
import { createContext, useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const navigate = useNavigate()

  const login = async (loginId, password) => {
    const { data } = await api.post('/auth/login', { loginId, password })
    localStorage.setItem('user', JSON.stringify(data.user))
    if (data.session) {
      localStorage.setItem('access_token', data.session.access_token)
    }
    setUser(data.user)
    navigate('/dashboard')
    return data
  }

  const signup = async (loginId, email, password) => {
    const { data } = await api.post('/auth/signup', { loginId, email, password })
    navigate('/login')
    return data
  }

  const forgotPassword = async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email })
    return data
  }

  const verifyOtpAndReset = async (email, otp, newPassword) => {
    const { data } = await api.post('/auth/verify-otp', { email, otp, newPassword })
    return data
  }

  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
    setUser(null)
    navigate('/login')
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, forgotPassword, verifyOtpAndReset, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
