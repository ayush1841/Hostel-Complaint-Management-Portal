// ─── routes/auth.js ──────────────────────────────
// Login aur Signup ke liye routes

const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { pool } = require('../db');

const router = express.Router();

// ─── SIGNUP ──────────────────────────────────────
// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  const { name, email, room, password } = req.body;

  // Validation
  if (!name || !email || !room || !password) {
    return res.status(400).json({ message: 'Sabhi fields bharna zaroori hai.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password kam se kam 6 characters ka hona chahiye.' });
  }

  try {
    const conn = await pool.getConnection();

    // Email already exist karta hai?
    const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      conn.release();
      return res.status(409).json({ message: 'Yeh email pehle se registered hai.' });
    }

    // Password hash karo
    const hashedPassword = await bcrypt.hash(password, 10);
    const newId = 'u' + Date.now();
    const now   = Date.now();

    // User insert karo (role hamesha 'student' hogi signup mein)
    await conn.query(
      'INSERT INTO users (id, name, email, password, role, room, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newId, name, email, hashedPassword, 'student', room, now]
    );

    conn.release();
    res.status(201).json({ message: 'Account ban gaya! Ab login karo.' });

  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error. Dobara try karo.' });
  }
});

// ─── LOGIN ───────────────────────────────────────
// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ message: 'Email, password aur role required hai.' });
  }

  try {
    const conn = await pool.getConnection();

    // User dhundo
    const [users] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);
    conn.release();

    if (users.length === 0) {
      return res.status(401).json({ message: 'Galat credentials ya role mismatch.' });
    }

    const user = users[0];

    // Role match karta hai?
    if (user.role !== role) {
      return res.status(401).json({ message: 'Galat credentials ya role mismatch.' });
    }

    // Password check karo
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Galat credentials ya role mismatch.' });
    }

    // JWT Token banao (7 din ke liye valid)
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Password field hata ke user data bhejo
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful!',
      token,
      user: userWithoutPassword
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error. Dobara try karo.' });
  }
});

module.exports = router;
