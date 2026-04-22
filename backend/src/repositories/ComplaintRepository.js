/**
 * ComplaintRepository — In-Memory Implementation (Priority-enabled)
 *
 * Identical interface to MySQL version — swap by changing only this file.
 * Seeds 5 diverse complaints with Priority levels for demo purposes.
 */

const Complaint = require('../models/Complaint');

// ─── Seed data ────────────────────────────────────────────────────────────────
let store = [
  new Complaint({ id:'ccms-001', createdAt:'2026-04-10T09:30:00.000Z',
    studentName:'Arjun Mehta',   studentEmail:'arjun@college.edu',   category:'Academic',
    description:'Mid-semester exam timetable was not released on time, causing serious preparation issues for students across all departments.',
    status:'In Progress', priority:'High',
    adminRemarks:'Timetable committee notified. Updated schedule published within 2 working days.', attachmentUrl:'' }),

  new Complaint({ id:'ccms-002', createdAt:'2026-04-15T11:00:00.000Z',
    studentName:'Priya Sharma',  studentEmail:'priya@college.edu',   category:'Infrastructure',
    description:'Computer Lab 3 projector has been non-functional for the past two weeks, disrupting all practical sessions.',
    status:'Pending', priority:'Medium',
    adminRemarks:'', attachmentUrl:'/uploads/lab3_projector_issue.jpg' }),

  new Complaint({ id:'ccms-003', createdAt:'2026-04-18T14:45:00.000Z',
    studentName:'Rohan Das',     studentEmail:'rohan@college.edu',   category:'Admin',
    description:'Scholarship disbursement for the semester has been delayed by 3 weeks without any official communication from the finance office.',
    status:'Resolved', priority:'High',
    adminRemarks:'Funds transferred on 21-April. Please check your registered bank account.', attachmentUrl:'' }),

  new Complaint({ id:'ccms-004', createdAt:'2026-04-20T08:15:00.000Z',
    studentName:'Sneha Patil',   studentEmail:'sneha@college.edu',   category:'Hostel',
    description:'Hot water supply in Girls Hostel Block C has been intermittent for the past month. Multiple requests to warden have gone unanswered.',
    status:'In Progress', priority:'Medium',
    adminRemarks:'Plumber scheduled for 23-April. Temporary geysers arranged.', attachmentUrl:'' }),

  new Complaint({ id:'ccms-005', createdAt:'2026-04-22T07:00:00.000Z',
    studentName:'Vikram Nair',   studentEmail:'vikram@college.edu',  category:'Other',
    description:'College bus service route 4 consistently arrives 30–45 minutes late every morning, causing students to miss first-period lectures.',
    status:'Pending', priority:'Low',
    adminRemarks:'', attachmentUrl:'/uploads/bus_schedule_route4.pdf' }),
];

class ComplaintRepository {
  async findAll({ status, category, search, sort = 'desc', priority } = {}) {
    let results = [...store];
    if (status)   results = results.filter(c => c.status   === status);
    if (category) results = results.filter(c => c.category === category);
    if (priority) results = results.filter(c => c.priority === priority);
    if (search) {
      const q = search.toLowerCase();
      results  = results.filter(c =>
        c.studentName.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    }
    results.sort((a, b) =>
      sort === 'asc'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );
    return results;
  }

  async findById(id) {
    return store.find(c => c.id === id) ?? null;
  }

  async insert(complaint) {
    store.push(complaint);
    return complaint;
  }

  async update(id, { status, adminRemarks, priority }) {
    const idx = store.findIndex(c => c.id === id);
    if (idx === -1) return null;
    const d = store[idx].toJSON();
    store[idx] = new Complaint({
      id:            d.complaintId,
      createdAt:     d.timestamp,
      studentName:   d.studentName,
      studentEmail:  d.studentEmail,
      category:      d.category,
      description:   d.description,
      attachmentUrl: d.attachmentUrl,
      status:        status       !== undefined ? status       : d.status,
      adminRemarks:  adminRemarks !== undefined ? adminRemarks : d.adminRemarks,
      priority:      priority     !== undefined ? priority     : d.priority,
    });
    return store[idx];
  }

  async delete(id) {
    const before = store.length;
    store = store.filter(c => c.id !== id);
    return store.length < before;
  }

  async getStats() {
    const all = store;
    return {
      total:      all.length,
      pending:    all.filter(c => c.status === 'Pending').length,
      inProgress: all.filter(c => c.status === 'In Progress').length,
      resolved:   all.filter(c => c.status === 'Resolved').length,
      byCategory: {
        Academic:       all.filter(c => c.category === 'Academic').length,
        Infrastructure: all.filter(c => c.category === 'Infrastructure').length,
        Admin:          all.filter(c => c.category === 'Admin').length,
        Hostel:         all.filter(c => c.category === 'Hostel').length,
        Other:          all.filter(c => c.category === 'Other').length,
      },
      byPriority: {
        High:   all.filter(c => c.priority === 'High').length,
        Medium: all.filter(c => c.priority === 'Medium').length,
        Low:    all.filter(c => c.priority === 'Low').length,
      },
    };
  }
}

module.exports = ComplaintRepository;
