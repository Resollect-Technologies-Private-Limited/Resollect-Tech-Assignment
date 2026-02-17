const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/loans — List loans (paginated, filterable, sortable)
router.get('/', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || '';
  const status = req.query.status || '';
  const sortBy = req.query.sortBy || 'loans.created_at';
  const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';

  // Build WHERE clause
  let whereClause = '';
  const whereConditions = [];
  const dataParams = [];

  if (search) {
    whereConditions.push(`(b.name LIKE ? OR loans.loan_number LIKE ?)`);
    dataParams.push(`%${search}%`, `%${search}%`);
  }

  if (status) {
    whereConditions.push(`loans.status = ?`);
    dataParams.push(status);
  }

  if (whereConditions.length > 0) {
    whereClause = 'WHERE ' + whereConditions.join(' AND ');
  }

  const allowedSortColumns = {
    'loans.principal_amount': 'CAST(loans.principal_amount AS TEXT)',
    'loans.outstanding_amount': 'CAST(loans.outstanding_amount AS TEXT)',
    'loans.interest_rate': 'loans.interest_rate',
    'loans.created_at': 'loans.created_at',
    'loans.start_date': 'loans.start_date',
    'loans.status': 'loans.status',
    'loans.loan_number': 'loans.loan_number',
    'b.name': 'b.name'
  };

  const sortColumn = allowedSortColumns[sortBy] || 'loans.created_at';

  // Data query
  const dataQuery = `
    SELECT loans.*, b.name as borrower_name, b.email as borrower_email
    FROM loans
    JOIN borrowers b ON loans.borrower_id = b.id
    ${whereClause}
    ORDER BY ${sortColumn} ${sortOrder}
    LIMIT ? OFFSET ?
  `;

  const countQuery = `SELECT COUNT(*) as total FROM loans`;

  db.get(countQuery, [], (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const total = countResult.total;
    const totalPages = Math.ceil(total / limit);

    db.all(dataQuery, [...dataParams, limit, offset], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        loans: rows,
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

// GET /api/stats — Portfolio summary statistics
router.get('/stats', (req, res) => {
  const query = `
    SELECT
      COUNT(DISTINCT loans.id) as totalLoans,
      SUM(loans.principal_amount) as totalPrincipal,
      SUM(loans.outstanding_amount) as totalOutstanding,
      AVG(loans.interest_rate) as avgInterestRate,
      SUM(CASE WHEN loans.status = 'Active' THEN 1 ELSE 0 END) as activeLoans,
      SUM(CASE WHEN loans.status = 'Closed' THEN 1 ELSE 0 END) as closedLoans,
      SUM(CASE WHEN loans.status = 'Default' THEN 1 ELSE 0 END) as defaultLoans,
      SUM(CASE WHEN loans.status = 'Pending' THEN 1 ELSE 0 END) as pendingLoans
    FROM loans
    JOIN payments ON loans.id = payments.loan_id
  `;

  db.get(query, [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      totalLoans: row.totalLoans || 0,
      totalPrincipal: row.totalPrincipal || 0,
      totalOutstanding: row.totalOutstanding || 0,
      avgInterestRate: Math.round((row.avgInterestRate || 0) * 100) / 100,
      activeLoans: row.activeLoans || 0,
      closedLoans: row.closedLoans || 0,
      defaultLoans: row.defaultLoans || 0,
      pendingLoans: row.pendingLoans || 0
    });
  });
});

// GET /api/loans/:id — Single loan with borrower info
router.get('/:id', (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT loans.*,
           b.name as borrower_name,
           b.email as borrower_email,
           b.phone as borrower_phone,
           b.address as borrower_address,
           b.credit_score as borrower_credit_score
    FROM loans
    JOIN borrowers b ON loans.borrower_id = b.id
    WHERE loans.id = ?
  `;

  db.get(query, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!row) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    const loan = {
      id: row.id,
      loan_number: row.loan_number,
      principal_amount: row.principal_amount,
      interest_rate: row.interest_rate,
      tenure_months: row.tenure_months,
      emi_amount: row.emi_amount,
      start_date: row.start_date,
      end_date: row.end_date,
      status: row.status,
      outstanding_amount: row.outstanding_amount,
      created_at: row.created_at,
      borrower: {
        id: row.borrower_id,
        name: row.borrower_name,
        email: row.borrower_email,
        phone: row.borrower_phone,
        address: row.borrower_address,
        credit_score: row.borrower_credit_score
      }
    };

    res.json(loan);
  });
});

module.exports = router;
