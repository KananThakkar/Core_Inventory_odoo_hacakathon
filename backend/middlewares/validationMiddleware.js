// Validation middleware for auth routes
// Runs BEFORE the controller to reject bad input early

// Login ID: 6-12 alphanumeric characters
const LOGIN_ID_REGEX = /^[a-zA-Z0-9]{6,12}$/;
// Password: min 8 chars, at least 1 lowercase, 1 uppercase, 1 special char
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
// Basic email format check
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates signup request body.
 */
function validateSignup(req, res, next) {
  const { loginId, email, password } = req.body;
  const errors = [];

  if (!loginId || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (!LOGIN_ID_REGEX.test(loginId)) {
    errors.push('Login ID must be 6-12 alphanumeric characters');
  }

  if (!EMAIL_REGEX.test(email)) {
    errors.push('Please enter a valid email address');
  }

  if (!PASSWORD_REGEX.test(password)) {
    errors.push('Password must be 8+ characters with at least one lowercase, one uppercase, and one special character');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join('. ') });
  }

  next();
}

/**
 * Validates login request body.
 */
function validateLogin(req, res, next) {
  const { loginId, password } = req.body;

  if (!loginId || !password) {
    return res.status(400).json({ error: 'Login ID and Password are required' });
  }

  next();
}

/**
 * Validates forgot-password request body (Step 1 — send OTP).
 */
function validateForgotPassword(req, res, next) {
  const { email } = req.body;

  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  next();
}

/**
 * Validates verify-otp request body (Step 2 — verify OTP + new password).
 */
function validateVerifyOtp(req, res, next) {
  const { email, otp, newPassword } = req.body;
  const errors = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('Please enter a valid email address');
  }

  if (!otp || otp.length !== 6) {
    errors.push('OTP must be a 6-digit code');
  }

  if (!newPassword) {
    errors.push('New password is required');
  } else if (!PASSWORD_REGEX.test(newPassword)) {
    errors.push('New password must be 8+ characters with at least one lowercase, one uppercase, and one special character');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join('. ') });
  }

  next();
}

module.exports = { validateSignup, validateLogin, validateForgotPassword, validateVerifyOtp };
