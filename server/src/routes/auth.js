const express = require('express');
const bcrypt = require('bcrypt');
const passport = require('passport');
const { query } = require('../config/db');
const { validate } = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../validators/auth.validator');

const router = express.Router();

const SALT_ROUNDS = 12;

/**
 * POST /api/auth/register
 * Register a new user account.
 */
router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if email or username already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email.toLowerCase().trim(), username.trim()]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'A user with that email or username already exists.' });
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Insert user
    const result = await query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, created_at',
      [username.trim(), email.toLowerCase().trim(), passwordHash]
    );

    const newUser = result.rows[0];

    // Auto-login after registration
    req.login(newUser, (err) => {
      if (err) {
        console.error('Auto-login error after registration:', err);
        return res.status(201).json({ user: newUser });
      }
      return res.status(201).json({ user: newUser });
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/auth/login
 * Authenticate user with email and password.
 */
router.post('/login', validate(loginSchema), (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).json({ error: 'Internal server error.' });
    }

    if (!user) {
      return res.status(401).json({ error: info?.message || 'Invalid credentials.' });
    }

    req.login(user, (loginErr) => {
      if (loginErr) {
        console.error('Session login error:', loginErr);
        return res.status(500).json({ error: 'Failed to establish session.' });
      }

      return res.json({ user });
    });
  })(req, res, next);
});

/**
 * POST /api/auth/logout
 * Destroy the current session.
 */
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'Logout failed.' });
    }

    req.session.destroy((destroyErr) => {
      if (destroyErr) {
        console.error('Session destroy error:', destroyErr);
      }
      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully.' });
    });
  });
});

/**
 * GET /api/auth/me
 * Get the currently authenticated user's profile.
 */
router.get('/me', (req, res) => {
  if (req.isAuthenticated()) {
    return res.json({ user: req.user });
  }
  return res.status(401).json({ user: null });
});

module.exports = router;
