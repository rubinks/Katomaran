import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile')
};

export const urlAPI = {
  create: (data) => api.post('/url/create', data),
  getAll: () => api.get('/url/all'),
  get: (id) => api.get(`/url/${id}`),
  update: (id, data) => api.put(`/url/${id}`, data),
  delete: (id) => api.delete(`/url/${id}`),
  getQRCode: (id) => api.get(`/url/${id}/qrcode`),
  getStats: () => api.get('/url/stats')
};

export const analyticsAPI = {
  get: (id) => api.get(`/analytics/url/${id}`)
};

export default api;
