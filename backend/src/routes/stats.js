/**
 * Stats Router
 * Base path: /api/stats
 */

const express             = require('express');
const router              = express.Router();
const ComplaintRepository = require('../repositories/ComplaintRepository');

const repo = new ComplaintRepository();

router.get('/', async (_req, res) => {
  try {
    const stats = await repo.getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
