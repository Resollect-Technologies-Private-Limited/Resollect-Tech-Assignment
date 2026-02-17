import React, { useState, useEffect } from 'react';
import { fetchLoans, fetchStats } from '../api/loanApi';
import { formatCurrency } from '../utils/formatters';
import SearchBar from '../components/SearchBar';
import StatusFilter from '../components/StatusFilter';
import LoanTable from '../components/LoanTable';
import Pagination from '../components/Pagination';

function Portfolio() {
  const [loans, setLoans] = useState([]);
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('loans.created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);

  const handleStatusChange = (e) => {
    const statuses = ['', 'Pending', 'Active', 'Default', 'Closed'];
    const selectedIndex = e.target.selectedIndex;
    setStatusFilter(statuses[selectedIndex]);
    setPage(1);
  };

  useEffect(() => {
    setLoading(true);
    fetchLoans({ page, search: searchTerm, status: statusFilter, sortBy, sortOrder })
      .then((data) => {
        setLoans(data.loans);
        setTotalPages(data.pagination.totalPages);
      })
      .catch((err) => console.error('Failed to fetch loans:', err))
      .finally(() => setLoading(false));
  }, [page, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchStats()
      .then((data) => setStats(data))
      .catch((err) => console.error('Failed to fetch stats:', err));
  }, []);

  const handleSort = (column, order) => {
    setSortBy(column);
    setSortOrder(order);
    setPage(1);
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    setPage(1);
  };

  return (
    <div className="portfolio-page">
      <h1>Loan Portfolio</h1>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Loans</div>
            <div className="stat-value">{stats.totalLoans}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Principal</div>
            <div className="stat-value">{formatCurrency(stats.totalPrincipal)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Outstanding</div>
            <div className="stat-value">{formatCurrency(stats.totalOutstanding)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Interest Rate</div>
            <div className="stat-value">{stats.avgInterestRate}%</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active</div>
            <div className="stat-value">{stats.activeLoans}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Closed</div>
            <div className="stat-value">{stats.closedLoans}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Default</div>
            <div className="stat-value">{stats.defaultLoans}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value">{stats.pendingLoans}</div>
          </div>
        </div>
      )}

      <div className="filters-row">
        <SearchBar value={searchTerm} onChange={handleSearch} />
        <StatusFilter value={statusFilter} onChange={handleStatusChange} />
      </div>

      {loading ? (
        <div className="loading">Loading loans...</div>
      ) : (
        <>
          <LoanTable
            loans={loans}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

export default Portfolio;
