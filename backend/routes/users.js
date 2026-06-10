// ─── routes/users.js ─────────────────────────────
// User profile ke liye routes

const express = require('express');
const { pool } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// ─── GET CURRENT USER PROFILE ────────────────────
// GET /api/users/me
router.get('/me', async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [users] = await conn.query(
      'SELECT id, name, email, role, room, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    conn.release();

    if (users.length === 0) {
      return res.status(404).json({ message: 'User nahi mila.' });
    }

    res.json(users[0]);
  } catch (err) {
    res.status(500).json({ message: 'Profile fetch karne mein error.' });
  }
});

// ─── GET ALL USERS (Admin only) ──────────────────
// GET /api/users
router.get('/', async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Sirf admin users dekh sakta hai.' });
  }

  try {
    const conn = await pool.getConnection();
    const [users] = await conn.query(
      'SELECT id, name, email, role, room, created_at FROM users ORDER BY created_at DESC'
    );
    conn.release();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Users fetch karne mein error.' });
  }
});

module.exports = router;
