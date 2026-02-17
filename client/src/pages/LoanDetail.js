import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchLoanById, fetchPayments } from '../api/loanApi';
import { formatCurrency, formatDate, formatPercentage } from '../utils/formatters';
import Pagination from '../components/Pagination';

function LoanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [payments, setPayments] = useState([]);
  const [paymentPage, setPaymentPage] = useState(1);
  const [paymentTotalPages, setPaymentTotalPages] = useState(1);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLoanById(id)
      .then((data) => {
        setLoan(data);
      })
      .catch((err) => {
        setError(err.message);
      });
  }, [id]);

  useEffect(() => {
    fetchPayments(id, { page: paymentPage })
      .then((data) => {
        setPayments(data.payments);
        setPaymentTotalPages(data.pagination.totalPages);
      })
      .catch((err) => console.error('Failed to fetch payments:', err));
  }, [id, paymentPage]);

  const { borrower } = loan;

  if (error) {
    return (
      <div className="error-page">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')} className="btn-back">Back to Portfolio</button>
      </div>
    );
  }

  const getStatusClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`;
  };

  return (
    <div className="loan-detail-page">
      <button onClick={() => navigate('/')} className="btn-back">
        &larr; Back to Portfolio
      </button>

      <div className="detail-header">
        <h1>Loan {loan.loan_number}</h1>
        <span className={getStatusClass(loan.status)}>{loan.status}</span>
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <h2>Loan Summary</h2>
          <div className="detail-rows">
            <div className="detail-row">
              <span className="detail-label">Principal Amount</span>
              <span className="detail-value">{formatCurrency(loan.principal_amount)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Outstanding Amount</span>
              <span className="detail-value">{formatCurrency(loan.outstanding_amount)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Interest Rate</span>
              <span className="detail-value">{formatPercentage(loan.interest_rate)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">EMI Amount</span>
              <span className="detail-value">{formatCurrency(loan.emi_amount)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Tenure</span>
              <span className="detail-value">{loan.tenure_months} months</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Start Date</span>
              <span className="detail-value">{formatDate(loan.start_date)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">End Date</span>
              <span className="detail-value">{formatDate(loan.end_date)}</span>
            </div>
          </div>
        </div>

        <div className="detail-card">
          <h2>Borrower Information</h2>
          <div className="detail-rows">
            <div className="detail-row">
              <span className="detail-label">Name</span>
              <span className="detail-value">{borrower.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">{borrower.email}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Phone</span>
              <span className="detail-value">{borrower.phone}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Address</span>
              <span className="detail-value">{borrower.address}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Credit Score</span>
              <span className="detail-value">{borrower.credit_score}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="payments-section">
        <h2>Payment History</h2>
        {payments.length === 0 ? (
          <p className="empty-state">No payments found</p>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="loan-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Amount</th>
                    <th>Payment Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.transaction_id}</td>
                      <td>{formatCurrency(payment.amount)}</td>
                      <td>{formatDate(payment.payment_date)}</td>
                      <td>{formatDate(payment.due_date)}</td>
                      <td>
                        <span className={`status-badge status-${payment.status.toLowerCase()}`}>
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={paymentPage}
              totalPages={paymentTotalPages}
              onPageChange={setPaymentPage}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default LoanDetail;
