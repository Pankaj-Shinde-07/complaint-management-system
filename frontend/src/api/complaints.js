/**
 * API service layer — production-ready
 * Uses VITE_API_BASE_URL env var in production (set on Vercel)
 * Falls back to /api (Vite dev proxy) in development
 */
import axios from 'axios';

const BASE = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}/api`
  : '/api';

export const fetchComplaints = (filters = {}) =>
  axios.get(`${BASE}/complaints`, { params: filters }).then(r => r.data);

export const fetchComplaintById = (id) =>
  axios.get(`${BASE}/complaints/${id}`).then(r => r.data);

export const createComplaint = (payload) =>
  axios.post(`${BASE}/complaints`, payload).then(r => r.data);

export const updateComplaint = (id, updates) =>
  axios.patch(`${BASE}/complaints/${id}`, updates).then(r => r.data);

export const deleteComplaint = (id) =>
  axios.delete(`${BASE}/complaints/${id}`).then(r => r.data);

export const fetchStats = () =>
  axios.get(`${BASE}/stats`).then(r => r.data);

export const checkHealth = () =>
  axios.get(`${BASE}/health`).then(r => r.data);

// ─── CSV Export ───────────────────────────────────────────────────────────────
export function exportToCSV(complaints, filename = 'complaints.csv') {
  const headers = [
    'Complaint ID','Student Name','Student Email','Category',
    'Description','Timestamp','Status','Priority','Admin Remarks','Attachment URL',
  ];
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = complaints.map(c => [
    esc(c.complaintId), esc(c.studentName), esc(c.studentEmail), esc(c.category),
    esc(c.description), esc(new Date(c.timestamp).toLocaleString('en-IN')),
    esc(c.status), esc(c.priority), esc(c.adminRemarks), esc(c.attachmentUrl),
  ].join(','));
  const csv  = [headers.join(','), ...rows].join('\r\n');
  const url  = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url; link.download = filename; link.click();
  URL.revokeObjectURL(url);
}
