const express             = require('express');
const router              = express.Router();
const Complaint           = require('../models/complaint');
const ComplaintRepository = require('../repositories/ComplaintRepository');
const notifications       = require('../services/NotificationService');

const repo = new ComplaintRepository();

// GET /api/complaints?status=&category=&search=&sort=&priority=
router.get('/', async (req, res) => {
  try {
    const { status, category, search, sort, priority } = req.query;
    const list = await repo.findAll({ status, category, search, sort, priority });
    res.json({ success: true, count: list.length, data: list.map(c => c.toJSON()) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/complaints/:id
router.get('/:id', async (req, res) => {
  try {
    const c = await repo.findById(req.params.id);
    if (!c) return res.status(404).json({ success: false, message: 'Complaint not found.' });
    res.json({ success: true, data: c.toJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/complaints
router.post('/', async (req, res) => {
  try {
    const complaint = Complaint.create(req.body);
    await repo.insert(complaint);
    notifications.onComplaintCreated(complaint);
    res.status(201).json({ success: true, data: complaint.toJSON() });
  } catch (err) {
    const code = /required|must be/.test(err.message) ? 400 : 500;
    res.status(code).json({ success: false, message: err.message });
  }
});

// PATCH /api/complaints/:id
router.patch('/:id', async (req, res) => {
  try {
    const { status, adminRemarks, priority } = req.body;
    if (status   && !Complaint.STATUS_ENUM.includes(status))
      return res.status(400).json({ success: false, message: `status must be one of: ${Complaint.STATUS_ENUM.join(', ')}` });
    if (priority && !Complaint.PRIORITY_ENUM.includes(priority))
      return res.status(400).json({ success: false, message: `priority must be one of: ${Complaint.PRIORITY_ENUM.join(', ')}` });

    const before  = await repo.findById(req.params.id);
    const updated = await repo.update(req.params.id, { status, adminRemarks, priority });
    if (!updated) return res.status(404).json({ success: false, message: 'Complaint not found.' });

    if (status && before && status !== before.status) {
      notifications.onStatusUpdated(updated, before.status);
    }
    res.json({ success: true, data: updated.toJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/complaints/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await repo.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Complaint not found.' });
    notifications.onComplaintDeleted(req.params.id);
    res.json({ success: true, message: 'Complaint deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
