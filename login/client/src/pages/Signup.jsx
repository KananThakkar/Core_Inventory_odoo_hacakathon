import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppLogo from '../components/AppLogo'
import './Auth.css'

function Signup() {
  const [formData, setFormData] = useState({
    loginId: '',
    email: '',
    password: '',
    rePassword: '',
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.rePassword) {
      setError('Passwords do not match')
      return
    }

    try {
      const res = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loginId: formData.loginId,
          email: formData.email,
          password: formData.password,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Signup failed')
        return
      }

      navigate('/login')
    } catch {
      setError('Signup failed. Please try again.')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <AppLogo />
        <h1>Sign up Page</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="loginId">Enter Login Id</label>
            <input
              id="loginId"
              name="loginId"
              type="text"
              value={formData.loginId}
              onChange={handleChange}
              placeholder="6-12 characters"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Enter Email Id</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Enter Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Min 8 chars, upper, lower, special"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rePassword">Re-Enter Password</label>
            <input
              id="rePassword"
              name="rePassword"
              type="password"
              value={formData.rePassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              required
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="btn-primary">
            SIGN UP
          </button>
        </form>

        <div className="auth-links">
          <Link to="/login">Already have an account? Sign In</Link>
        </div>
      </div>
    </div>
  )
}

export default Signup
