import { Link } from 'react-router-dom'
import AppLogo from '../components/AppLogo'
import './Auth.css'

function ForgetPassword() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <AppLogo />
        <h1>Forget Password</h1>
        <p className="forget-desc">
          Enter your email to receive instructions to reset your password.
        </p>
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <label htmlFor="email">Enter Email Id</label>
            <input
              id="email"
              type="email"
              placeholder="your@email.com"
              required
            />
          </div>
          <button type="submit" className="btn-primary">
            SEND RESET LINK
          </button>
        </form>
        <div className="auth-links">
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  )
}

export default ForgetPassword
