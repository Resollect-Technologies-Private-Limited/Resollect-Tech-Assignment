const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/loans/:id/payments — Payment history for a loan
router.get('/loans/:id/payments', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const countQuery = `SELECT COUNT(*) as total FROM payments`;
  const dataQuery = `
    SELECT * FROM payments
    ORDER BY due_date DESC
    LIMIT ? OFFSET ?
  `;

  db.get(countQuery, [], (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const total = countResult.total;
    const totalPages = Math.ceil(total / limit);

    db.all(dataQuery, [limit, offset], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        payments: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      });
    });
  });
});

module.exports = router;
