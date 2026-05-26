import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach police token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('policeToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// IMPORTANT: do NOT redirect on 401 — just reject
api.interceptors.response.use(
  (res) => res.data,
  (error) => {
    return Promise.reject(
      error.response?.data || { message: error.message || 'Network error' }
    );
  }
);

// ── SOS ALERTS  →  /api/sos ──────────────────────────────────────────────────
export const sosAPI = {
  getAll:       (params = {}) => api.get('/sos/all-alerts', { params }),
  getNearby:    (lat, lng, radius = 10) => api.get('/sos/nearby', { params: { latitude:lat, longitude:lng, radius } }),
  updateStatus: (id, status)  => api.put(`/sos/${id}/status`, { status }),
};

// ── LOCATION  →  /api/location ───────────────────────────────────────────────
export const locationAPI = {
  getLive:    (userId)     => api.get(`/location/live/${userId}`),
  getHistory: (sosAlertId) => api.get(`/location/history/${sosAlertId}`),
};

// ── REPORTS  →  /api/reports ─────────────────────────────────────────────────
export const reportsAPI = {
  getAll:         ()   => api.get('/reports/all'),
  getGenerateUrl: (id) => `${BASE_URL}/reports/generate/${id}`,
};

export default api;