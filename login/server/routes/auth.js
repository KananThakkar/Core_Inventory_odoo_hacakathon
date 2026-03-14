const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');

const router = express.Router();

// Login ID: 6-12 chars, alphanumeric
const loginIdRegex = /^[a-zA-Z0-9]{6,12}$/;
// Password: min 8 chars, at least 1 lowercase, 1 uppercase, 1 special char
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/signup', (req, res) => {
  const { loginId, email, password } = req.body;

  const errors = [];

  if (!loginId || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (!loginIdRegex.test(loginId)) {
    errors.push('Login ID must be 6-12 characters (alphanumeric only)');
  }

  if (!emailRegex.test(email)) {
    errors.push('Please enter a valid email address');
  }

  if (!passwordRegex.test(password)) {
    errors.push('Password must be 8+ characters with at least one lowercase, one uppercase, and one special character');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join('. ') });
  }

  db.get('SELECT id FROM users WHERE login_id = ?', [loginId], (err, row) => {
    if (err) return res.status(500).json({ error: 'Server error. Please try again.' });
    if (row) {
      return res.status(400).json({ error: 'Login ID already exists. Please choose a unique Login ID.' });
    }

    db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()], (err2, row2) => {
      if (err2) return res.status(500).json({ error: 'Server error. Please try again.' });
      if (row2) {
        return res.status(400).json({ error: 'Email already exists. Please use a different email.' });
      }

      const hashedPassword = bcrypt.hashSync(password, 10);
      db.run(
        'INSERT INTO users (login_id, email, password) VALUES (?, ?, ?)',
        [loginId, email.toLowerCase(), hashedPassword],
        function (err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to create user. Please try again.' });
          }
          res.status(201).json({ success: true, message: 'Account created successfully!' });
        }
      );
    });
  });
});

router.post('/login', (req, res) => {
  const { loginId, password } = req.body;

  if (!loginId || !password) {
    return res.status(400).json({ error: 'Login ID and Password are required' });
  }

  db.get('SELECT * FROM users WHERE login_id = ?', [loginId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Server error. Please try again.' });
    }
    if (!user) {
      return res.status(401).json({ error: 'Invalid Login Id or Password' });
    }

    const match = bcrypt.compareSync(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid Login Id or Password' });
    }

    res.json({ success: true, message: 'Login successful', user: { loginId: user.login_id, email: user.email } });
  });
});

module.exports = router;
