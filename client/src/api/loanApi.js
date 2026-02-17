const BASE_URL = '/api';

export async function fetchLoans({ page = 1, limit = 10, search = '', status = '', sortBy = '', sortOrder = 'desc' } = {}) {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString()
  });

  if (search) params.append('search', search);
  if (status) params.append('status', status);
  if (sortBy) params.append('sortBy', sortBy);
  if (sortOrder) params.append('sortOrder', sortOrder);

  const response = await fetch(`${BASE_URL}/loans?${params}`);
  if (!response.ok) throw new Error('Failed to fetch loans');
  return response.json();
}

export async function fetchLoanById(id, signal) {
  const response = await fetch(`${BASE_URL}/loans/${id}`, { signal });
  if (!response.ok) throw new Error('Failed to fetch loan');
  return response.json();
}

export async function fetchPayments(loanId, { page = 1, limit = 10 } = {}, signal) {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString()
  });

  const response = await fetch(`${BASE_URL}/loans/${loanId}/payments?${params}`, { signal });
  if (!response.ok) throw new Error('Failed to fetch payments');
  return response.json();
}

export async function fetchStats() {
  const response = await fetch(`${BASE_URL}/loans/stats`);
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json();
}
