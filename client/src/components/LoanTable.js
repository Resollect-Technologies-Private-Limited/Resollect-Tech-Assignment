import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatDate } from '../utils/formatters';

const COLUMNS = [
  { key: 'loans.loan_number', label: 'Loan Number' },
  { key: 'b.name', label: 'Borrower' },
  { key: 'loans.principal_amount', label: 'Principal' },
  { key: 'loans.outstanding_amount', label: 'Outstanding' },
  { key: 'loans.interest_rate', label: 'Rate' },
  { key: 'loans.status', label: 'Status' },
  { key: 'loans.start_date', label: 'Start Date' },
];

function LoanTable({ loans, sortBy, sortOrder, onSort }) {
  const navigate = useNavigate();

  const handleSort = (column) => {
    if (sortBy === column) {
      onSort(column, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(column, 'asc');
    }
  };

  const getSortIcon = (column) => {
    if (sortBy !== column) return ' \u2195';
    return sortOrder === 'asc' ? ' \u2191' : ' \u2193';
  };

  const getStatusClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`;
  };

  if (!loans || loans.length === 0) {
    return <div className="empty-state">No loans found</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="loan-table">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th key={col.key} onClick={() => handleSort(col.key)} className="sortable">
                {col.label}{getSortIcon(col.key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr key={loan.id} onClick={() => navigate(`/loans/${loan.id}`)} className="clickable-row">
              <td>{loan.loan_number}</td>
              <td>{loan.borrower_name}</td>
              <td>{formatCurrency(loan.principal_amount)}</td>
              <td>{formatCurrency(loan.outstanding_amount)}</td>
              <td>{loan.interest_rate}%</td>
              <td><span className={getStatusClass(loan.status)}>{loan.status}</span></td>
              <td>{formatDate(loan.start_date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LoanTable;
