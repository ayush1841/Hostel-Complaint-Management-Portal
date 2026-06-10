// // ─── db.js ──────────────────────────────────────
// // MySQL se connection banata hai aur tables create karta hai

// const mysql = require('mysql2/promise');
// require('dotenv').config();

// // Connection Pool banate hain (zyada efficient hota hai)
// const pool = mysql.createPool({
//   host:     process.env.DB_HOST,
//   user:     process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
// });

// // ─── Database aur Tables Initialize karo ─────────
// async function initDB() {
//   // Pehle database create karo agar exist nahi karta
//   const tempConn = await mysql.createConnection({
//     host:     process.env.DB_HOST,
//     user:     process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//   });

//   await tempConn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
//   await tempConn.end();

//   // Ab tables banao
//   const conn = await pool.getConnection();

//   // USERS TABLE
//   await conn.query(`
//     CREATE TABLE IF NOT EXISTS users (
//       id          VARCHAR(30)  PRIMARY KEY,
//       name        VARCHAR(100) NOT NULL,
//       email       VARCHAR(100) NOT NULL UNIQUE,
//       password    VARCHAR(255) NOT NULL,
//       role        ENUM('student', 'warden', 'admin') DEFAULT 'student',
//       room        VARCHAR(20)  DEFAULT '',
//       created_at  BIGINT       NOT NULL
//     )
//   `);

//   // COMPLAINTS TABLE
//   await conn.query(`
//     CREATE TABLE IF NOT EXISTS complaints (
//       id            VARCHAR(30)   PRIMARY KEY,
//       student_id    VARCHAR(30)   NOT NULL,
//       student_name  VARCHAR(100)  NOT NULL,
//       room          VARCHAR(20)   NOT NULL,
//       category      VARCHAR(50)   NOT NULL,
//       title         VARCHAR(255)  NOT NULL,
//       description   TEXT          NOT NULL,
//       priority      ENUM('urgent', 'normal', 'low') DEFAULT 'normal',
//       status        ENUM('pending', 'inprogress', 'resolved', 'rejected') DEFAULT 'pending',
//       assigned_to   VARCHAR(100)  DEFAULT '',
//       remarks       TEXT ,
//       created_at    BIGINT        NOT NULL,
//       updated_at    BIGINT        NOT NULL,
//       FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
//     )
//   `);

//   // COMPLAINT_HISTORY TABLE (timeline ke liye)
//   await conn.query(`
//     CREATE TABLE IF NOT EXISTS complaint_history (
//       id            INT AUTO_INCREMENT PRIMARY KEY,
//       complaint_id  VARCHAR(30)   NOT NULL,
//       action        VARCHAR(100)  NOT NULL,
//       done_by       VARCHAR(100)  NOT NULL,
//       time          BIGINT        NOT NULL,
//       FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
//     )
//   `);

//   conn.release();
//   console.log('✅ Database aur Tables ready hain!');

//   // Default seed data insert karo (pehli baar ke liye)
//   await seedDefaultData();
// }

// // ─── Seed Data (demo users) ───────────────────────
// async function seedDefaultData() {
//   const bcrypt = require('bcryptjs');
//   const conn = await pool.getConnection();

//   // Check karo kya already seeded hai
//   const [rows] = await conn.query("SELECT COUNT(*) as cnt FROM users");
//   if (rows[0].cnt > 0) {
//     conn.release();
//     return; // Pehle se data hai, skip karo
//   }

//   const now = Date.now();
//   const hash = async (p) => await bcrypt.hash(p, 10);

//   // Default users insert karo
//   await conn.query(`INSERT INTO users VALUES ?`, [[
//     ['u1', 'Admin Kumar',  'admin',    await hash('admin123'),   'admin',   '', now],
//     ['u2', 'Warden Singh', 'warden',   await hash('warden123'),  'warden',  '', now],
//     ['u3', 'Rahul Sharma', 'rahul@st.com', await hash('123456'), 'student', 'A-101', now],
//     ['u4', 'Priya Verma',  'priya@st.com', await hash('123456'), 'student', 'B-205', now],
//     ['u5', 'Amit Patel',   'amit@st.com',  await hash('123456'), 'student', 'C-302', now],
//   ]]);

//   // Sample complaints
//   const c1time = now - 86400000 * 5;
//   const c2time = now - 86400000 * 3;
//   const c3time = now - 86400000 * 1;

//   await conn.query(`INSERT INTO complaints VALUES ?`, [[
//     ['c1', 'u3', 'Rahul Sharma', 'A-101', 'Plumbing',      'Water leakage in bathroom',      'There is a severe water leakage from the pipe under the sink.',     'urgent', 'resolved',   'Warden Singh', 'Pipe replaced. Issue resolved.', c1time, now - 86400000 * 2],
//     ['c2', 'u4', 'Priya Verma',  'B-205', 'Electricity',   'Flickering lights in room',      'The ceiling light has been flickering for 3 days.',                 'normal', 'inprogress', 'Warden Singh', '',                              c2time, now - 86400000 * 1],
//     ['c3', 'u5', 'Amit Patel',   'C-302', 'Mess / Food',   'Poor food quality in mess',      'The quality of food served in the mess has degraded significantly.', 'normal', 'pending',    '',             '',                              c3time, c3time],
//     ['c4', 'u3', 'Rahul Sharma', 'A-101', 'Wi-Fi / Internet','No internet after 10 PM',      'Internet drops completely every night after 10 PM.',                'urgent', 'pending',    '',             '',                              now - 43200000, now - 43200000],
//     ['c5', 'u4', 'Priya Verma',  'B-205', 'Cleanliness',   'Common bathroom not cleaned',    'The common bathroom on 2nd floor not cleaned for 4 days.',          'urgent', 'rejected',   'Warden Singh', 'Cleaning schedule shows it was cleaned.', now - 86400000 * 7, now - 86400000 * 6],
//     ['c6', 'u5', 'Amit Patel',   'C-302', 'Furniture',     'Broken chair in room',           'One of the study chairs has a broken leg.',                         'low',    'inprogress', 'Warden Singh', '',                              now - 86400000 * 4, now - 86400000 * 2],
//   ]]);

//   // History entries
//   await conn.query(`INSERT INTO complaint_history (complaint_id, action, done_by, time) VALUES ?`, [[
//     ['c1', 'Complaint Submitted', 'Rahul Sharma',  c1time],
//     ['c1', 'Marked In Progress',  'Warden Singh',  now - 86400000 * 3],
//     ['c1', 'Resolved',            'Warden Singh',  now - 86400000 * 2],
//     ['c2', 'Complaint Submitted', 'Priya Verma',   c2time],
//     ['c2', 'Marked In Progress',  'Warden Singh',  now - 86400000 * 1],
//     ['c3', 'Complaint Submitted', 'Amit Patel',    c3time],
//     ['c4', 'Complaint Submitted', 'Rahul Sharma',  now - 43200000],
//     ['c5', 'Complaint Submitted', 'Priya Verma',   now - 86400000 * 7],
//     ['c5', 'Rejected',            'Warden Singh',  now - 86400000 * 6],
//     ['c6', 'Complaint Submitted', 'Amit Patel',    now - 86400000 * 4],
//     ['c6', 'Marked In Progress',  'Warden Singh',  now - 86400000 * 2],
//   ]]);

//   conn.release();
//   console.log('✅ Default seed data insert ho gaya!');
// }

// module.exports = { pool, initDB };


// const mysql = require("mysql2");

// const connection = mysql.createConnection({
//   host: "localhost",
//   user: "root",
//   password: "ayush1841",
//   database: "hostel_complaint_portal"
// });

// connection.connect((err) => {
//   if (err) {
//     console.log("Database connection failed:", err);
//   } else {
//     console.log("Connected to MySQL Database");
//   }
// });

// module.exports = connection;

// const mysql = require("mysql2/promise");

// const pool = mysql.createPool({
//   host: "localhost",
//   user: "root",
//   password: "ayush1841",
//   database: "hostel_complaint_portal",
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// module.exports = { pool };

require('dotenv').config();

const mysql = require('mysql2/promise');

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'hostel_complaint_portal',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// DB connection test
async function initDB() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Database Connected');
    connection.release();
  } catch (err) {
    console.error('❌ Database connection failed:', err);
    throw err;
  }
}

module.exports = { pool, initDB };