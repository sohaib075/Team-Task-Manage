/**
 * API client wrapper for making requests to the backend.
 * All requests include credentials (cookies) for session auth.
 */

const API_BASE = '/api';

/**
 * Make an API request.
 * @param {string} endpoint - API endpoint (e.g., '/auth/login')
 * @param {object} options - Fetch options
 * @returns {Promise<any>} Parsed JSON response
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // Include cookies for session auth
    ...options,
  };

  // Don't set Content-Type for FormData
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const response = await fetch(url, config);

  // Handle non-JSON responses
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = response.status;
    error.details = data.details;
    throw error;
  }

  return data;
}

// ─── Auth API ────────────────────────────────────────
export const authAPI = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

// ─── Teams API ───────────────────────────────────────
export const teamsAPI = {
  list: () => request('/teams'),
  create: (data) => request('/teams', { method: 'POST', body: JSON.stringify(data) }),
  get: (id) => request(`/teams/${id}`),
  update: (id, data) => request(`/teams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/teams/${id}`, { method: 'DELETE' }),
  addMember: (id, data) => request(`/teams/${id}/members`, { method: 'POST', body: JSON.stringify(data) }),
  removeMember: (id, userId) => request(`/teams/${id}/members/${userId}`, { method: 'DELETE' }),
  invite: (id, data) => request(`/teams/${id}/invite`, { method: 'POST', body: JSON.stringify(data) }),
};

// ─── Tasks API ───────────────────────────────────────
export const tasksAPI = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });
    const qs = searchParams.toString();
    return request(`/tasks${qs ? `?${qs}` : ''}`);
  },
  create: (data) => request('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  get: (id) => request(`/tasks/${id}`),
  update: (id, data) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  reminders: () => request('/tasks/reminders'),
};
