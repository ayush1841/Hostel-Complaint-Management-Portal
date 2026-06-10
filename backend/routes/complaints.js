// ─── routes/complaints.js ────────────────────────
// Complaints ke liye saari APIs

const express = require('express');
const { pool } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Saare routes ke liye auth required hai
router.use(authMiddleware);

// ─── Helper: Complaint ka full data lao (history ke saath) ──
async function getComplaintWithHistory(conn, complaintId) {
  const [complaints] = await conn.query(
    'SELECT * FROM complaints WHERE id = ?', [complaintId]
  );
  if (complaints.length === 0) return null;

  const c = complaints[0];

  // History bhi lao
  const [history] = await conn.query(
    'SELECT action, done_by as `by`, time FROM complaint_history WHERE complaint_id = ? ORDER BY time ASC',
    [complaintId]
  );

  return { ...c, history };
}

// ─── GET ALL COMPLAINTS ──────────────────────────
// GET /api/complaints
// Student: sirf apni complaints | Warden/Admin: sabki
router.get('/', async (req, res) => {
  try {
    const conn = await pool.getConnection();

    let complaints;
    if (req.user.role === 'student') {
      // Student ko sirf apni complaints milegi
      [complaints] = await conn.query(
        'SELECT * FROM complaints WHERE student_id = ? ORDER BY created_at DESC',
        [req.user.id]
      );
    } else {
      // Warden/Admin ko sabki complaints milegi
      [complaints] = await conn.query(
        'SELECT * FROM complaints ORDER BY created_at DESC'
      );
    }

    // Har complaint ki history bhi attach karo
    const result = await Promise.all(complaints.map(async (c) => {
      const [history] = await conn.query(
        'SELECT action, done_by as `by`, time FROM complaint_history WHERE complaint_id = ? ORDER BY time ASC',
        [c.id]
      );
      return { ...c, history };
    }));

    conn.release();
    res.json(result);

  } catch (err) {
    console.error('Get complaints error:', err);
    res.status(500).json({ message: 'Complaints fetch karne mein error.' });
  }
});

// ─── SUBMIT NEW COMPLAINT ────────────────────────
// POST /api/complaints
router.post('/', async (req, res) => {
  // Sirf student complaint submit kar sakta hai
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Sirf students complaint submit kar sakte hain.' });
  }

  const { category, title, description, priority } = req.body;

  if (!category || !title || !description || !priority) {
    return res.status(400).json({ message: 'Sabhi fields required hain.' });
  }

  try {
    const conn = await pool.getConnection();

    // Student ki room fetch karo
    const [users] = await conn.query('SELECT name, room FROM users WHERE id = ?', [req.user.id]);
    const student = users[0];

    const newId  = 'c' + Date.now() + Math.floor(Math.random() * 1000);
    const now    = Date.now();

    // Complaint insert karo
    await conn.query(
      `INSERT INTO complaints 
       (id, student_id, student_name, room, category, title, description, priority, status, assigned_to, remarks, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', '', ?, ?)`,
      [newId, req.user.id, student.name, student.room, category, title, description, priority, now, now]
    );

    // History mein entry dalo
    await conn.query(
      'INSERT INTO complaint_history (complaint_id, action, done_by, time) VALUES (?, ?, ?, ?)',
      [newId, 'Complaint Submitted', student.name, now]
    );

    const newComplaint = await getComplaintWithHistory(conn, newId);
    conn.release();

    res.status(201).json({ message: 'Complaint submit ho gayi!', complaint: newComplaint });

  } catch (err) {
    console.error('Submit complaint error:', err);
    res.status(500).json({ message: 'Complaint submit karne mein error.' });
  }
});

// ─── UPDATE STATUS (Warden/Admin) ────────────────
// PATCH /api/complaints/:id/status
router.patch('/:id/status', async (req, res) => {
  if (req.user.role === 'student') {
    return res.status(403).json({ message: 'Students status update nahi kar sakte.' });
  }

  const { status, remarks } = req.body;
  const validStatuses = ['inprogress', 'resolved', 'rejected'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Valid status do: inprogress, resolved, ya rejected.' });
  }

  if (status === 'rejected' && !remarks) {
    return res.status(400).json({ message: 'Rejection ke liye reason dena zaroori hai.' });
  }

  try {
    const conn = await pool.getConnection();

    // Complaint exist karti hai?
    const [existing] = await conn.query('SELECT * FROM complaints WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      conn.release();
      return res.status(404).json({ message: 'Complaint nahi mili.' });
    }

    const now = Date.now();
    const actionMap = {
      inprogress: 'Marked In Progress',
      resolved:   'Resolved',
      rejected:   'Rejected'
    };

    // Status update karo
    await conn.query(
      'UPDATE complaints SET status = ?, assigned_to = ?, remarks = ?, updated_at = ? WHERE id = ?',
      [status, req.user.name, remarks || existing[0].remarks, now, req.params.id]
    );

    // History mein entry
    await conn.query(
      'INSERT INTO complaint_history (complaint_id, action, done_by, time) VALUES (?, ?, ?, ?)',
      [req.params.id, actionMap[status], req.user.name, now]
    );

    const updated = await getComplaintWithHistory(conn, req.params.id);
    conn.release();

    res.json({ message: `Status update ho gaya: ${status}`, complaint: updated });

  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ message: 'Status update mein error.' });
  }
});

// ─── WITHDRAW COMPLAINT (Student) ────────────────
// DELETE /api/complaints/:id
router.delete('/:id', async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Sirf student apni complaint withdraw kar sakta hai.' });
  }

  try {
    const conn = await pool.getConnection();

    // Check: yeh complaint is student ki hai?
    const [rows] = await conn.query(
      'SELECT * FROM complaints WHERE id = ? AND student_id = ?',
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      conn.release();
      return res.status(404).json({ message: 'Complaint nahi mili ya aapki nahi hai.' });
    }

    // Sirf pending complaint withdraw ho sakti hai
    if (rows[0].status !== 'pending') {
      conn.release();
      return res.status(400).json({ message: 'Sirf pending complaints withdraw ki ja sakti hain.' });
    }

    await conn.query('DELETE FROM complaints WHERE id = ?', [req.params.id]);
    conn.release();

    res.json({ message: 'Complaint withdraw ho gayi.' });

  } catch (err) {
    console.error('Withdraw error:', err);
    res.status(500).json({ message: 'Complaint withdraw karne mein error.' });
  }
});

// ─── GET ANALYTICS (Warden/Admin) ────────────────
// GET /api/complaints/analytics
router.get('/analytics', async (req, res) => {
  if (req.user.role === 'student') {
    return res.status(403).json({ message: 'Access denied.' });
  }

  try {
    const conn = await pool.getConnection();

    const [total]      = await conn.query('SELECT COUNT(*) as cnt FROM complaints');
    const [byStatus]   = await conn.query('SELECT status, COUNT(*) as cnt FROM complaints GROUP BY status');
    const [byPriority] = await conn.query('SELECT priority, COUNT(*) as cnt FROM complaints GROUP BY priority');
    const [byCategory] = await conn.query('SELECT category, COUNT(*) as cnt FROM complaints GROUP BY category ORDER BY cnt DESC');

    conn.release();

    res.json({
      total: total[0].cnt,
      byStatus,
      byPriority,
      byCategory
    });

  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ message: 'Analytics fetch karne mein error.' });
  }
});

module.exports = router;
