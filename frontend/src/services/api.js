import axios from 'axios';

// ── Base URL ─────────────────────────────────────────────────
// In development: your Express server runs on port 5000
// In production:  replace with your deployed backend URL
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT token ─────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sos_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: normalise errors ────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';

    // Auto-logout on 401 (token expired / invalid)
    if (error.response?.status === 401) {
      localStorage.removeItem('sos_token');
      localStorage.removeItem('sos_user');
      window.location.href = '/login';
    }

    return Promise.reject(new Error(message));
  }
);

export default api;