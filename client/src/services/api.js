import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // When sending FormData, remove the default Content-Type so the browser
  // sets it automatically with the correct multipart boundary
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

// Handle errors
API.interceptors.response.use(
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

// Auth API
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getProfile: () => API.get('/auth/me'),
  updatePassword: (data) => API.put('/auth/updatepassword', data)
};

// Bikes API
export const bikesAPI = {
  getAll: (params) => API.get('/bikes', { params }),
  getById: (id) => API.get(`/bikes/${id}`),
  create: (data) => API.post('/bikes', data),
  update: (id, data) => API.put(`/bikes/${id}`, data),
  delete: (id) => API.delete(`/bikes/${id}`),
  allocate: (id, data) => API.post(`/bikes/${id}/allocate`, data),
  deallocate: (id, data) => API.post(`/bikes/${id}/deallocate`, data),
  updateStatus: (id, data) => API.put(`/bikes/${id}/status`, data),
  getHistory: (id) => API.get(`/bikes/${id}/history`),
  getStats: () => API.get('/bikes/stats/overview'),
  getReviews: (id) => API.get(`/bikes/${id}/reviews`),
  addReview: (id, data) => API.post(`/bikes/${id}/reviews`, data),
  deleteReview: (bikeId, reviewId) => API.delete(`/bikes/${bikeId}/reviews/${reviewId}`)
};

// Users API
export const usersAPI = {
  getAll: () => API.get('/admin/users'),
  getProfile: () => API.get('/users/profile'),
  updateProfile: (data) => API.put('/users/profile', data),
  uploadDocuments: (data) => API.post('/users/upload-documents', data),
  getDashboard: () => API.get('/users/dashboard')
};

// Admin API
export const adminAPI = {
  getDashboard: () => API.get('/admin/dashboard'),
  getUsers: (params) => API.get('/admin/users', { params }),
  updateUser: (id, data) => API.patch(`/admin/users/${id}`, data),
  getAllocations: () => API.get('/admin/allocations'),
  getAllocationHistory: () => API.get('/admin/history'),
  getHistory: (params) => API.get('/admin/history', { params }),
  seedData: () => API.post('/admin/seed')
};

export default API;
