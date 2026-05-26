import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// ── The real user token from mobile app login (Harini's account) ────────────
// Since there's no admin login endpoint in your backend, we log in as the
// existing user (Harini) to get a valid JWT for making API calls.
// The dashboard will use this token transparently.

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Track the real backend token separately from the admin session token
let _backendToken = sessionStorage.getItem('_backendToken') || null;

const setBackendToken = (t) => {
  _backendToken = t;
  if (t) sessionStorage.setItem('_backendToken', t);
  else    sessionStorage.removeItem('_backendToken');
};

// Attach real backend token on every request
api.interceptors.request.use((config) => {
  if (_backendToken) config.headers.Authorization = `Bearer ${_backendToken}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const msg = error.response?.data?.message || error.message || 'Network error';
    return Promise.reject({ message: msg, status: error.response?.status });
  }
);

// ── Bootstrap: log in as the real user to get a backend JWT ─────────────────
// This runs once when the dashboard loads. Uses Harini's credentials.
// Replace phone/password if the user changes.
export const bootstrapBackendAuth = async () => {
  if (_backendToken) return true; // already have token
  try {
    // POST /api/auth/login → { success, data:{ token, ... } }
    const res = await axios.post(`${BASE_URL}/auth/login`, {
      phone:    '6369254389',   // Harini's phone from MongoDB
      password: 'harini123',    // ← CHANGE THIS to Harini's actual password
    });
    const token = res.data?.data?.token;
    if (token) { setBackendToken(token); return true; }
  } catch (e) {
    console.warn('Backend auth failed — API calls will be unauthenticated:', e.message);
  }
  return false;
};

// ── USERS  →  /api/users ────────────────────────────────────────────────────
export const usersAPI = {
  // GET /api/users/all?role=&isActive=&search=
  // Response: { success, count, data:[...] }
  getAll:    (params = {}) => api.get('/users/all', { params }),

  // GET /api/users/analytics
  // Response: { success, data:{ users:{total,active,blocked}, alerts:{total,active,resolved}, monthlyAlerts:[...] } }
  analytics: ()            => api.get('/users/analytics'),

  // GET /api/users/:id
  getById:   (id)          => api.get(`/users/${id}`),

  // PUT /api/users/:id/block
  block:     (id)          => api.put(`/users/${id}/block`),

  // PUT /api/users/:id/unblock
  unblock:   (id)          => api.put(`/users/${id}/unblock`),

  // DELETE /api/users/:id
  delete:    (id)          => api.delete(`/users/${id}`),
};

// ── SOS ALERTS  →  /api/sos ─────────────────────────────────────────────────
export const sosAPI = {
  // GET /api/sos/all-alerts?status=
  // Response: { success, count, data:[...] }
  getAll:       (params = {}) => api.get('/sos/all-alerts', { params }),

  // PUT /api/sos/:id/status   body:{ status }
  // Response: { success, data: alert }
  updateStatus: (id, status)  => api.put(`/sos/${id}/status`, { status }),
};

// ── SMS  →  /api/sms ────────────────────────────────────────────────────────
export const smsAPI = {
  // GET /api/sms/logs?status=&page=&limit=
  // Response: { success, total, data:[...] }
  getLogs:    (params = {}) => api.get('/sms/logs', { params }),

  // GET /api/sms/stats
  // Response: { success, data:{ totalSent, totalDelivered, totalFailed, totalPending, total } }
  getStats:   ()            => api.get('/sms/stats'),

  // GET /api/sms/logs/:sosAlertId
  getByAlert: (id)          => api.get(`/sms/logs/${id}`),
};

// ── REPORTS  →  /api/reports ────────────────────────────────────────────────
export const reportsAPI = {
  // GET /api/reports/all  (resolved alerts)
  getAll: () => api.get('/reports/all'),
};

export default api;