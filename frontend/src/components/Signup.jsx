// Signup component — modern Tailwind UI with inline validation
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { validateField } from '../hooks/useFormValidation'
import InputField from './InputField'

function Signup() {
  const [formData, setFormData] = useState({
    loginId: '',
    email: '',
    password: '',
    rePassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setServerError('')

    // Real-time validation on change
    const error = validateField(name, value)
    setFieldErrors((prev) => ({ ...prev, [name]: error }))

    // Cross-field: check password match when re-entering
    if (name === 'rePassword' && value && formData.password !== value) {
      setFieldErrors((prev) => ({ ...prev, rePassword: 'Passwords do not match' }))
    } else if (name === 'password' && formData.rePassword && formData.rePassword !== value) {
      setFieldErrors((prev) => ({ ...prev, rePassword: 'Passwords do not match' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    // Validate all fields
    const errors = {}
    for (const [key, value] of Object.entries(formData)) {
      const err = validateField(key, value)
      if (err) errors[key] = err
    }

    // Cross-field password match
    if (formData.password !== formData.rePassword) {
      errors.rePassword = 'Passwords do not match'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)
    try {
      await signup(formData.loginId, formData.email, formData.password)
    } catch (err) {
      setServerError(err.response?.data?.error || 'Signup failed. Please try again.')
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
            Sign up Page
          </h1>

          <form onSubmit={handleSubmit}>
            <InputField
              id="loginId"
              name="loginId"
              label="Enter Login Id"
              type="text"
              value={formData.loginId}
              onChange={handleChange}
              placeholder="6-12 characters"
              error={fieldErrors.loginId}
            />

            <InputField
              id="email"
              name="email"
              label="Enter Email Id"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              error={fieldErrors.email}
            />

            <InputField
              id="password"
              name="password"
              label="Enter Password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Min 8 chars, upper, lower, special"
              error={fieldErrors.password}
            />

            <InputField
              id="rePassword"
              name="rePassword"
              label="Re-Enter Password"
              type="password"
              value={formData.rePassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              error={fieldErrors.rePassword}
            />

            {/* Server error */}
            {serverError && (
              <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{serverError}</p>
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
              {loading ? 'SIGNING UP...' : 'SIGN UP'}
            </button>
          </form>

          {/* Footer link */}
          <div className="mt-6 text-center text-sm">
            <Link to="/login" className="text-gray-700 font-medium hover:underline">
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
