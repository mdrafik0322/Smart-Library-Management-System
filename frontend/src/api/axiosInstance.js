import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT ──────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('libratrack_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: global error handling ──────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;

    if (response?.status === 401) {
      localStorage.removeItem('libratrack_token');
      localStorage.removeItem('libratrack_user');
      window.location.href = '/login?session=expired';
      return Promise.reject(error);
    }

    if (response?.status === 403) {
      return Promise.reject({ ...error, message: 'You do not have permission for this action.' });
    }

    if (response?.status >= 500) {
      return Promise.reject({ ...error, message: 'Server error. Please try again later.' });
    }

    const message = response?.data?.message || response?.data?.error || error.message;
    return Promise.reject({ ...error, message });
  }
);

export default api;
