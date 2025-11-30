import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:7000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============== AUTH APIs ==============
export const authAPI = {
  login: (credentials) => api.post('/admin/login', credentials),
  logout: () => api.post('/admin/logout'),
  getProfile: () => api.get('/admin/profile'),
};

// ============== REPORTS APIs ==============
export const reportsAPI = {
  getReports: (params) => api.get('/admin/reports', { params }),
  updateStatus: (id, status) => api.post(`/admin/reports/${id}/status`, { status }),
  revealIdentity: (reportId, adminPassword) => 
    api.post('/admin/reveal-identity', { reportId, adminPassword }),
};

// ============== TEACHERS APIs ==============
export const teachersAPI = {
  getTeachers: () => api.get('/admin/teachers'),
  createTeacher: (data) => api.post('/admin/teachers', data),
  updateTeacher: (zaloId, data) => api.post('/admin/teachers', { zaloId, ...data }),
  deleteTeacher: (zaloId) => api.delete(`/admin/teachers/${zaloId}`),
};

// ============== SETTINGS APIs ==============
export const settingsAPI = {
  getPinStatus: () => api.get('/admin/pin/status'),
  updatePin: (newPin) => api.post('/admin/pin', { newPin }),
};

export default api;
