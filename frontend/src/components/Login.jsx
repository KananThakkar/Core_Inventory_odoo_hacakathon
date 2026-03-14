// Login component — modern Tailwind UI with validation and loading states
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import InputField from './InputField'

function Login() {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!loginId || !password) {
      setError('Login ID and Password are required')
      return
    }

    setLoading(true)
    try {
      await login(loginId, password)
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid Login Id or Password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-page)]">
      <div className="w-full max-w-md mx-auto">
        {/* App Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-900 rounded-xl mb-3">
            <span className="text-white text-xs font-semibold tracking-wide">LOGO</span>
          </div>
          <p className="text-gray-500 text-sm">Core Inventory</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900 text-center mb-6">
            Login Page
          </h1>

          <form onSubmit={handleSubmit}>
            <InputField
              id="loginId"
              label="Login Id"
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Enter Login Id"
            />

            <InputField
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
            />

            {/* Error message */}
            {error && (
              <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold tracking-wide
                hover:bg-gray-800 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center gap-2"
            >
              {loading && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          {/* Footer links */}
          <div className="mt-6 text-center text-sm">
            <Link to="/forgot-password" className="text-gray-700 font-medium hover:underline">
              Forget Password?
            </Link>
            <span className="mx-2 text-gray-400">|</span>
            <Link to="/signup" className="text-gray-700 font-medium hover:underline">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
