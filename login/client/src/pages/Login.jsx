import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppLogo from '../components/AppLogo'
import './Auth.css'

function Login() {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Invalid Login Id or Password')
        return
      }

      localStorage.setItem('user', JSON.stringify(data.user))
      navigate('/dashboard')
    } catch {
      setError('Invalid Login Id or Password')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <AppLogo />
        <h1>Login Page</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="loginId">Login Id</label>
            <input
              id="loginId"
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Enter Login Id"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              required
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="btn-primary">
            SIGN IN
          </button>
        </form>

        <div className="auth-links">
          <Link to="/forget-password">Forget Password?</Link>
          <span className="separator">|</span>
          <Link to="/signup">Sign Up</Link>
        </div>
      </div>
    </div>
  )
}

export default Login
