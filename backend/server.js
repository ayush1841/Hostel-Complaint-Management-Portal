// ═══════════════════════════════════════════════
//   HOSTELDESK BACKEND — server.js
//   Node.js + Express + MySQL
// ═══════════════════════════════════════════════

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const { initDB } = require('./db');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── MIDDLEWARE ──────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || '*', // Frontend URL
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json()); // JSON body parse karo

// ─── ROUTES ──────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/users',      require('./routes/users'));

// ─── HOME ROUTE (test ke liye) ───────────────────
app.get('/', (req, res) => {
  res.json({ message: '🏠 HostelDesk Backend chal raha hai!', status: 'OK' });
});

// ─── 404 HANDLER ─────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: 'Route nahi mili.' });
});

// ─── ERROR HANDLER ───────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ message: 'Kuch galat ho gaya. Dobara try karo.' });
});

// ─── SERVER START ─────────────────────────────────
async function startServer() {
  try {
    await initDB(); // Pehle DB aur tables banao
    app.listen(PORT, () => {
      console.log(`\n🚀 Server chal raha hai: http://localhost:${PORT}`);
      console.log(`📦 Database: ${process.env.DB_NAME}`);
      console.log(`🌐 CORS allowed: ${process.env.CLIENT_URL || '*'}\n`);
    });
  } catch (err) {
    console.error('❌ Server start nahi hua:', err);
    process.exit(1);
  }
}

startServer();
