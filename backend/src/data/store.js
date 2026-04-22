/**
 * In-Memory Data Store
 *
 * Acts as a lightweight substitute for a MySQL database during prototyping.
 * To migrate to MySQL, replace the array reads/writes below with
 * Sequelize/Knex queries on the `complaints` table.
 *
 * The store is a plain module-level array so it persists across requests
 * within a single Node.js process lifetime.
 */

/** @type {import('../models/complaint').Complaint[]} */
let complaints = [
  // Seed data for development — remove when connecting to a real DB
  {
    complaintId:  'seed-001',
    studentName:  'Arjun Mehta',
    studentEmail: 'arjun@college.edu',
    category:     'Academic',
    description:  'Mid-semester exam timetable was not released on time causing preparation issues.',
    timestamp:    '2026-04-10T09:30:00.000Z',
    status:       'In Progress',
    adminRemarks: 'Timetable committee has been notified.',
  },
  {
    complaintId:  'seed-002',
    studentName:  'Priya Sharma',
    studentEmail: 'priya@college.edu',
    category:     'Infrastructure',
    description:  'Computer Lab 3 projector is not working for the past two weeks.',
    timestamp:    '2026-04-15T11:00:00.000Z',
    status:       'Pending',
    adminRemarks: '',
  },
  {
    complaintId:  'seed-003',
    studentName:  'Rohan Das',
    studentEmail: 'rohan@college.edu',
    category:     'Admin',
    description:  'Scholarship disbursement for the semester has been delayed without any communication.',
    timestamp:    '2026-04-20T14:45:00.000Z',
    status:       'Resolved',
    adminRemarks: 'Funds have been transferred on 21-April. Check your bank account.',
  },
];

// ─── CRUD helpers (swap with DB calls during MySQL migration) ─────────────────

const getAll = () => [...complaints];

const getById = (id) => complaints.find((c) => c.complaintId === id) || null;

const insert = (complaint) => {
  complaints.push(complaint);
  return complaint;
};

const update = (id, updates) => {
  const idx = complaints.findIndex((c) => c.complaintId === id);
  if (idx === -1) return null;
  complaints[idx] = { ...complaints[idx], ...updates };
  return complaints[idx];
};

const remove = (id) => {
  const idx = complaints.findIndex((c) => c.complaintId === id);
  if (idx === -1) return false;
  complaints.splice(idx, 1);
  return true;
};

module.exports = { getAll, getById, insert, update, remove };
