// ForgotPassword component — 2-step OTP-based password reset
// Step 1: Enter email → receive OTP
// Step 2: Enter OTP + new password → reset password
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { validateField } from '../hooks/useFormValidation'
import InputField from './InputField'

function ForgotPassword() {
  // Step state: 'email' (Step 1) or 'otp' (Step 2)
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const { forgotPassword, verifyOtpAndReset } = useAuth()

  // Step 1: Send OTP to email
  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email) {
      setError('Please enter your email address')
      return
    }

    setLoading(true)
    try {
      const data = await forgotPassword(email)
      setSuccess(data.message || 'A 6-digit OTP has been sent to your email.')
      setStep('otp') // Advance to Step 2
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Verify OTP + set new password
  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validate new password
    const passwordError = validateField('password', newPassword)
    if (passwordError) {
      setFieldErrors({ newPassword: passwordError })
      return
    }

    if (newPassword !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' })
      return
    }

    if (!otp || otp.length !== 6) {
      setError('Please enter the 6-digit OTP from your email')
      return
    }

    setFieldErrors({})
    setLoading(true)
    try {
      const data = await verifyOtpAndReset(email, otp, newPassword)
      setSuccess(data.message || 'Password reset successfully!')
      setStep('done')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or expired OTP. Please try again.')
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
          <h1 className="text-xl font-semibold text-gray-900 text-center mb-2">
            Forgot Password
          </h1>

          {/* ========== STEP 1: Enter Email ========== */}
          {step === 'email' && (
            <>
              <p className="text-sm text-gray-500 text-center mb-6">
                Enter your email to receive a 6-digit OTP.
              </p>
              <form onSubmit={handleSendOtp}>
                <InputField
                  id="email"
                  label="Enter Email Id"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="your@email.com"
                />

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
                  {loading ? 'SENDING...' : 'SEND OTP'}
                </button>
              </form>
            </>
          )}

          {/* ========== STEP 2: Enter OTP + New Password ========== */}
          {step === 'otp' && (
            <>
              <p className="text-sm text-gray-500 text-center mb-6">
                Enter the 6-digit OTP sent to <strong>{email}</strong> and set your new password.
              </p>

              {success && (
                <div className="mb-4 px-3 py-2.5 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              )}

              <form onSubmit={handleVerifyOtp}>
                {/* OTP Input */}
                <div className="mb-5">
                  <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Enter OTP
                  </label>
                  <input
                    id="otp"
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '')); setError(''); }}
                    placeholder="6-digit code"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-center tracking-[0.5em] font-mono text-lg
                      focus:border-gray-500 outline-none transition-colors duration-200"
                  />
                </div>

                <InputField
                  id="newPassword"
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setFieldErrors({}); }}
                  placeholder="Min 8 chars, upper, lower, special"
                  error={fieldErrors.newPassword}
                />

                <InputField
                  id="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors({}); }}
                  placeholder="Re-enter new password"
                  error={fieldErrors.confirmPassword}
                />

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
                  {loading ? 'RESETTING...' : 'RESET PASSWORD'}
                </button>

                {/* Resend OTP */}
                <button
                  type="button"
                  onClick={() => { setStep('email'); setError(''); setSuccess(''); }}
                  className="w-full mt-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  ← Back to enter email
                </button>
              </form>
            </>
          )}

          {/* ========== DONE: Password reset success ========== */}
          {step === 'done' && (
            <div className="text-center py-4">
              <div className="mb-4 px-3 py-2.5 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700">{success}</p>
              </div>
              <Link
                to="/login"
                className="inline-block mt-2 px-6 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold
                  hover:bg-gray-800 transition-colors duration-200"
              >
                GO TO LOGIN
              </Link>
            </div>
          )}

          {/* Back to login (visible on Step 1 only) */}
          {step === 'email' && (
            <div className="mt-6 text-center text-sm">
              <Link to="/login" className="text-gray-700 font-medium hover:underline">
                Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
