// Auth routes — slim routing layer that delegates to controller + middleware
const express = require('express');
const router = express.Router();
const { signup, login, forgotPassword, verifyOtpAndResetPassword } = require('../controllers/authController');
const { validateSignup, validateLogin, validateForgotPassword, validateVerifyOtp } = require('../middlewares/validationMiddleware');

// POST /api/auth/signup
router.post('/signup', validateSignup, signup);

// POST /api/auth/login
router.post('/login', validateLogin, login);

// POST /api/auth/forgot-password  (Step 1: send OTP)
router.post('/forgot-password', validateForgotPassword, forgotPassword);

// POST /api/auth/verify-otp  (Step 2: verify OTP + set new password)
router.post('/verify-otp', validateVerifyOtp, verifyOtpAndResetPassword);

module.exports = router;
