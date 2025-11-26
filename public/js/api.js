// public/js/api.js
// API utility functions

const API_BASE = '/api';

// Generic API request handler
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Guest API
const guestAPI = {
  getAll: () => apiRequest('/guests'),
  getById: (id) => apiRequest(`/guests/${id}`),
  create: (data) => apiRequest('/guests', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/guests/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiRequest(`/guests/${id}`, { method: 'DELETE' }),
};

// Room API
const roomAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/rooms${query ? '?' + query : ''}`);
  },
  getById: (id) => apiRequest(`/rooms/${id}`),
  getAvailable: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/rooms/available?${query}`);
  },
  create: (data) => apiRequest('/rooms', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiRequest(`/rooms/${id}`, { method: 'DELETE' }),
};

// Reservation API
const reservationAPI = {
  getAll: () => apiRequest('/reservations'),
  getById: (id) => apiRequest(`/reservations/${id}`),
  getByGuest: (guestId) => apiRequest(`/reservations/guest/${guestId}`),
  create: (data) => apiRequest('/reservations', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/reservations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  cancel: (id) => apiRequest(`/reservations/${id}/cancel`, { method: 'PATCH' }),
  checkIn: (id) => apiRequest(`/reservations/${id}/checkin`, { method: 'PATCH' }),
  checkOut: (id) => apiRequest(`/reservations/${id}/checkout`, { method: 'PATCH' }),
};

// Payment API
const paymentAPI = {
  getAll: () => apiRequest('/payments'),
  getById: (id) => apiRequest(`/payments/${id}`),
  getByReservation: (reservationId) => apiRequest(`/payments/reservation/${reservationId}`),
  create: (data) => apiRequest('/payments', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id, status) => apiRequest(`/payments/${id}/status`, { 
    method: 'PATCH', 
    body: JSON.stringify({ status }) 
  }),
};

// Dashboard API
const dashboardAPI = {
  getStats: () => apiRequest('/dashboard/stats'),
  getActivities: () => apiRequest('/dashboard/activities'),
};

// Utility functions
function showAlert(message, type = 'info') {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type}`;
  alertDiv.textContent = message;
  
  const container = document.querySelector('.container');
  if (container) {
    container.insertBefore(alertDiv, container.firstChild);
    setTimeout(() => alertDiv.remove(), 5000);
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

function getStatusBadgeClass(status) {
  const statusMap = {
    available: 'badge-success',
    occupied: 'badge-danger',
    maintenance: 'badge-warning',
    cleaning: 'badge-info',
    confirmed: 'badge-info',
    checked_in: 'badge-success',
    checked_out: 'badge-secondary',
    cancelled: 'badge-danger',
    completed: 'badge-success',
    pending: 'badge-warning',
    failed: 'badge-danger',
  };
  return statusMap[status] || 'badge-info';
}

