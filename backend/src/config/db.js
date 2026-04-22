/**
 * MySQL Connection Pool
 *
 * Uses mysql2/promise with a connection pool (max 10 connections).
 * Credentials are loaded from environment variables via dotenv.
 *
 * Usage:
 *   const db = require('./config/db');
 *   const [rows] = await db.query('SELECT * FROM complaints');
 */

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:             process.env.DB_HOST     || 'localhost',
  port:             Number(process.env.DB_PORT) || 3306,
  user:             process.env.DB_USER     || 'root',
  password:         process.env.DB_PASSWORD || '',
  database:         process.env.DB_NAME     || 'college_cms',
  waitForConnections: true,
  connectionLimit:  10,
  queueLimit:       0,
  // Return DATETIME as JS Date objects (handled in Complaint.fromDB)
  dateStrings:      false,
});

// Verify connectivity on startup (non-fatal — logs a warning if DB is unreachable)
pool.getConnection()
  .then((conn) => {
    console.log(`✅ MySQL connected → ${process.env.DB_NAME || 'college_cms'}`);
    conn.release();
  })
  .catch((err) => {
    console.warn(`⚠️  MySQL connection failed: ${err.message}`);
    console.warn('   Run "npm run migrate" first to create the database.');
  });

module.exports = pool;
