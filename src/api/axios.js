import axios from 'axios';

console.log("API URL:", import.meta.env.VITE_API_BASE_URL);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 (auto logout)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cc_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ================= AUTH =================
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// ================= LABS =================
export const getLabs = () => api.get('/labs');

// ================= STUDENT =================
export const submitComplaint = (data) => api.post('/complaints', data);
export const getMyComplaints = () => api.get('/complaints');
export const getComplaintById = (id) => api.get(`/complaints/${id}`);

// ================= ADMIN =================
export const getAllComplaints = (params) =>
  api.get('/admin/complaints', { params });

export const getTechnicians = () =>
  api.get('/admin/technicians');

export const assignTechnician = (id, data) =>
  api.put(`/admin/complaints/${id}/assign`, data);

export const rejectComplaint = (id, data) =>
  api.put(`/admin/complaints/${id}/reject`, data);

// ================= TECHNICIAN =================
export const getAssigned = () =>
  api.get('/technician/complaints');

export const updateStatus = (id, data) =>
  api.put(`/technician/complaints/${id}/status`, data);
