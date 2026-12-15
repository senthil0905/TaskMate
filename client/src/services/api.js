import axios from 'axios';

// ─────────────────────────────────────────────────────────────────────────────
// API Configuration
// Automatically detects Electron environment and uses injected API URL
// ─────────────────────────────────────────────────────────────────────────────

const getBaseURL = () => {
  // Check if running in Electron
  if (window.electronAPI?.isElectron) {
    return window.electronAPI.getApiUrl();
  }
  
  // Check for Vite env variable
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Default development URL
  return 'http://localhost:5000/api';
};

// ─────────────────────────────────────────────────────────────────────────────
// Axios Instance
// ─────────────────────────────────────────────────────────────────────────────
const API = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Request interceptor — attach JWT token automatically
// ─────────────────────────────────────────────────────────────────────────────
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─────────────────────────────────────────────────────────────────────────────
// Response interceptor — normalise errors
// ─────────────────────────────────────────────────────────────────────────────
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'An unexpected error occurred';
    
    // Handle 401 - token expired
    if (error?.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(new Error(message));
  }
);

export default API;

// ─────────────────────────────────────────────────────────────────────────────
// Service modules (exported for convenience)
// ─────────────────────────────────────────────────────────────────────────────
export const authService = {
  login: (email, password) => API.post('/auth/login', { email, password }).then(r => r.data),
  register: (name, email, password) => API.post('/auth/register', { name, email, password }).then(r => r.data),
  getProfile: () => API.get('/auth/me').then(r => r.data),
  updateProfile: (data) => API.put('/auth/profile', data).then(r => r.data),
};

export const taskService = {
  getAll: (params) => API.get('/tasks', { params }).then(r => r.data),
  create: (data) => API.post('/tasks', data).then(r => r.data),
  update: (id, data) => API.put(`/tasks/${id}`, data).then(r => r.data),
  delete: (id) => API.delete(`/tasks/${id}`).then(r => r.data),
  toggleComplete: (id) => API.put(`/tasks/${id}/complete`).then(r => r.data),
};

export const habitService = {
  getAll: () => API.get('/habits').then(r => r.data),
  create: (data) => API.post('/habits', data).then(r => r.data),
  update: (id, data) => API.put(`/habits/${id}`, data).then(r => r.data),
  delete: (id) => API.delete(`/habits/${id}`).then(r => r.data),
  log: (id, data) => API.post(`/habits/${id}/log`, data).then(r => r.data),
};

export const friendService = {
  getAll: () => API.get('/friends').then(r => r.data),
  sendRequest: (email) => API.post('/friends/request', { email }).then(r => r.data),
  respondRequest: (id, action) => API.put(`/friends/request/${id}`, { action }).then(r => r.data),
  remove: (id) => API.delete(`/friends/${id}`).then(r => r.data),
};

export const statsService = {
  getDaily: (params) => API.get('/stats/daily', { params }).then(r => r.data),
  getWeekly: (params) => API.get('/stats/weekly', { params }).then(r => r.data),
  getStreaks: () => API.get('/stats/streaks').then(r => r.data),
};

export const calendarService = {
  getNotes: (params) => API.get('/calendar/notes', { params }).then(r => r.data),
  upsertNote: (data) => API.post('/calendar/notes', data).then(r => r.data),
  getDiscussions: (params) => API.get('/calendar/discussions', { params }).then(r => r.data),
  postDiscussion: (data) => API.post('/calendar/discussions', data).then(r => r.data),
};

export const notificationService = {
  getAll: () => API.get('/notifications').then(r => r.data),
  markRead: (id) => API.put(`/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => API.put('/notifications/read-all').then(r => r.data),
};

export const settingsService = {
  get: () => API.get('/settings').then(r => r.data),
  update: (data) => API.put('/settings', data).then(r => r.data),
};

export const userService = {
  getProfile: () => API.get('/user/profile').then(r => r.data),
  updateProfile: (data) => API.put('/user/profile', data).then(r => r.data),
};