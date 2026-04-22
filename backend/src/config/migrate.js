/**
 * Database Migration & Seed Script
 *
 * Run with:  npm run migrate
 *
 * What it does:
 *   1. Creates the `college_cms` database if it doesn't exist
 *   2. Creates the `complaints` table with all required columns
 *   3. Seeds 5 diverse complaint records (skips if rows already exist)
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mysql   = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');

// ─── DDL ─────────────────────────────────────────────────────────────────────

const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS complaints (
    complaint_id    VARCHAR(36)   NOT NULL,
    student_name    VARCHAR(100)  NOT NULL,
    student_email   VARCHAR(150)  NOT NULL DEFAULT '',
    category        ENUM('Academic','Infrastructure','Admin','Hostel','Other') NOT NULL,
    description     TEXT          NOT NULL,
    timestamp       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status          ENUM('Pending','In Progress','Resolved') NOT NULL DEFAULT 'Pending',
    admin_remarks   TEXT          NOT NULL DEFAULT '',
    attachment_url  VARCHAR(500)  NOT NULL DEFAULT '',
    PRIMARY KEY (complaint_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

// ─── Seed Data (5 diverse complaints) ────────────────────────────────────────

const SEEDS = [
  {
    id:            uuidv4(),
    studentName:   'Arjun Mehta',
    studentEmail:  'arjun@college.edu',
    category:      'Academic',
    description:   'Mid-semester exam timetable was not released on time, causing serious preparation issues for students across all departments.',
    timestamp:     '2026-04-10 09:30:00',
    status:        'In Progress',
    adminRemarks:  'Timetable committee has been notified. Updated schedule will be published within 2 working days.',
    attachmentUrl: '',
  },
  {
    id:            uuidv4(),
    studentName:   'Priya Sharma',
    studentEmail:  'priya@college.edu',
    category:      'Infrastructure',
    description:   'Computer Lab 3 projector has been non-functional for the past two weeks, disrupting practical sessions.',
    timestamp:     '2026-04-15 11:00:00',
    status:        'Pending',
    adminRemarks:  '',
    attachmentUrl: '/uploads/lab3_projector_issue.jpg',
  },
  {
    id:            uuidv4(),
    studentName:   'Rohan Das',
    studentEmail:  'rohan@college.edu',
    category:      'Admin',
    description:   'Scholarship disbursement for the semester has been delayed by 3 weeks without any official communication from the finance office.',
    timestamp:     '2026-04-18 14:45:00',
    status:        'Resolved',
    adminRemarks:  'Funds have been transferred on 21-April. Please check your registered bank account.',
    attachmentUrl: '',
  },
  {
    id:            uuidv4(),
    studentName:   'Sneha Patil',
    studentEmail:  'sneha@college.edu',
    category:      'Hostel',
    description:   'Hot water supply in Girls Hostel Block C has been intermittent for the past month. Multiple requests to warden have gone unanswered.',
    timestamp:     '2026-04-20 08:15:00',
    status:        'In Progress',
    adminRemarks:  'Plumber has been scheduled for 23-April. Temporary geysers have been arranged.',
    attachmentUrl: '',
  },
  {
    id:            uuidv4(),
    studentName:   'Vikram Nair',
    studentEmail:  'vikram@college.edu',
    category:      'Other',
    description:   'The college bus service route 4 consistently arrives 30-45 minutes late in the morning, causing students to miss first-period lectures.',
    timestamp:     '2026-04-22 07:00:00',
    status:        'Pending',
    adminRemarks:  '',
    attachmentUrl: '/uploads/bus_schedule_route4.pdf',
  },
];

// ─── Migration Runner ─────────────────────────────────────────────────────────

async function migrate() {
  const dbName = process.env.DB_NAME || 'college_cms';

  console.log('\n🚀 Starting migration...\n');

  // Step 1: Connect WITHOUT specifying a database
  const connection = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     Number(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  // Step 2: Create database
  console.log(`📦 Creating database \`${dbName}\` (if not exists)...`);
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.query(`USE \`${dbName}\``);
  console.log(`   ✅ Database ready.`);

  // Step 3: Create table
  console.log('📋 Creating \`complaints\` table (if not exists)...');
  await connection.query(CREATE_TABLE_SQL);
  console.log('   ✅ Table ready.');

  // Step 4: Seed only if empty
  const [[{ count }]] = await connection.query('SELECT COUNT(*) AS count FROM complaints');
  if (Number(count) > 0) {
    console.log(`\n⚠️  Table already has ${count} row(s). Skipping seed to avoid duplicates.`);
    console.log('   To re-seed, run: DELETE FROM complaints; then re-run this script.\n');
  } else {
    console.log(`🌱 Seeding ${SEEDS.length} complaints...`);
    for (const s of SEEDS) {
      await connection.query(
        `INSERT INTO complaints
           (complaint_id, student_name, student_email, category, description,
            timestamp, status, admin_remarks, attachment_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [s.id, s.studentName, s.studentEmail, s.category, s.description,
         s.timestamp, s.status, s.adminRemarks, s.attachmentUrl]
      );
      console.log(`   ✅ Seeded: [${s.category}] ${s.studentName}`);
    }
  }

  await connection.end();
  console.log('\n🎉 Migration complete! You can now start the server with: npm run dev\n');
}

migrate().catch((err) => {
  console.error('\n❌ Migration failed!');
  console.error('   Code:   ', err.code    || 'N/A');
  console.error('   Errno:  ', err.errno   || 'N/A');
  console.error('   Message:', err.message || String(err));
  console.error('   SQL State:', err.sqlState || 'N/A');
  console.error('\n   Troubleshooting:');
  console.error('   1. Make sure MySQL service is running (check Services or Task Manager)');
  console.error('   2. Verify .env credentials match your MySQL root password');
  console.error('   3. Try: mysql -u root -p (enter password when prompted)\n');
  process.exit(1);
});
