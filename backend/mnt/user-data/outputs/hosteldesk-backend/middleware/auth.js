// ─── middleware/auth.js ──────────────────────────
// Har protected route ke pehle yeh middleware chalega
// Token verify karega aur req.user set karega

const jwt = require('jsonwebtoken');
require('dotenv').config();

function authMiddleware(req, res, next) {
  // Token header se lo: "Bearer <token>"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token nahi mila. Pehle login karo.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role, name }
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Token invalid ya expire ho gaya. Dobara login karo.' });
  }
}

module.exports = authMiddleware;
