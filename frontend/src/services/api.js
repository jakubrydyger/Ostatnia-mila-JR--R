import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
};

export const packagesAPI = {
  getAll: (params) => api.get('/packages/', { params }),
  getById: (id) => api.get(`/packages/${id}`),
  updateStatus: (id, status) => api.put(`/packages/${id}/status`, { status }),
  sync: (updates) => api.post('/packages/sync', updates),
};

export default api;