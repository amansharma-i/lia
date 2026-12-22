import axios from 'axios';

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(config.method?.toUpperCase() + ' ' + config.url);
  }
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;
      if (status === 401) {
        const publicPaths = ['/', '/privacy', '/terms', '/login', '/signup', '/verify-2fa'];
        const isPublicPath = publicPaths.some(path => window.location.pathname === path || window.location.pathname.startsWith(path));
        if (!isPublicPath) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  googleAuth: (data) => api.post('/auth/google', data),
  verify2FA: (data) => api.post('/auth/verify-2fa', data),
  generate2FA: () => api.get('/auth/generate-2fa'),
  enable2FA: (data) => api.post('/auth/enable-2fa', data),
  disable2FA: (data) => api.post('/auth/disable-2fa', data),
  sendSetup2FAOTP: (data) => api.post('/auth/send-setup-2fa-otp', data),
  verifySetup2FAOTP: (data) => api.post('/auth/verify-setup-2fa-otp', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  getProfile: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  logoutAllDevices: () => api.post('/auth/logout-all'),
  getDevices: () => api.get('/auth/devices'),
  changeEmail: (data) => api.post('/auth/change-email', data),
  updateProfile: (data) => {
    if (data instanceof FormData) {
      return api.put('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.put('/auth/profile', data);
  },
  sendSignupOTP: (data) => api.post('/auth/send-signup-otp', data),
  verifySignupOTP: (data) => api.post('/auth/verify-signup-otp', data),
  sendLoginOTP: (data) => api.post('/auth/send-login-otp', data),
  verifyLoginOTP: (data) => api.post('/auth/verify-login-otp', data),
  sendResetOTP: (data) => api.post('/auth/send-reset-otp', data),
  verifyResetOTP: (data) => api.post('/auth/verify-reset-otp', data),
};

export const clientAPI = {
  getAll: () => api.get('/clients'),
  getOne: (id) => api.get('/clients/' + id),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put('/clients/' + id, data),
  delete: (id) => api.delete('/clients/' + id),
};

export const productAPI = {
  getAll: () => api.get('/products'),
  getOne: (id) => api.get('/products/' + id),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put('/products/' + id, data),
  delete: (id) => api.delete('/products/' + id),
};

export const invoiceAPI = {
  getAll: (params) => api.get('/invoices', { params }),
  getOne: (id) => api.get('/invoices/' + id),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.put('/invoices/' + id, data),
  delete: (id) => api.delete('/invoices/' + id),
  updateStatus: (id, status) => api.patch('/invoices/' + id + '/status', { status }),
  getStats: () => api.get('/invoices/stats'),
  schedule: (id, data) => api.post('/invoices/' + id + '/schedule', data),
  cancelSchedule: (id) => api.post('/invoices/' + id + '/cancel-schedule'),
  exportCSV: (params) => api.get('/invoices/export/csv', { params, responseType: 'blob' }),
  exportExcel: (params) => api.get('/invoices/export/excel', { params, responseType: 'blob' }),
  bulkDelete: (data) => api.post('/invoices/bulk-delete', data),
  bulkSend: (data) => api.post('/invoices/bulk-send', data),
  bulkMarkPaid: (data) => api.post('/invoices/bulk-paid', data),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
};

export const paymentAPI = {
  process: (data) => api.post('/payments/process', data),
  webhook: (data) => api.post('/payments/webhook', data),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.patch('/notifications/' + id + '/read'),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  archive: (id) => api.patch('/notifications/' + id + '/archive'),
};

export const activityAPI = {
  getLogs: (params) => api.get('/activity', { params }),
  getAllLogs: (params) => api.get('/activity/all', { params }),
};

export const feedbackAPI = {
  submit: (data) => api.post('/feedback/submit', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getMy: () => api.get('/feedback/my'),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getHealth: () => api.get('/admin/health'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserDetail: (id) => api.get('/admin/users/' + id),
  suspendUser: (id, data) => api.post('/admin/users/' + id + '/suspend', data),
  activateUser: (id) => api.post('/admin/users/' + id + '/activate'),
  warnUser: (id, data) => api.post('/admin/users/' + id + '/warn', data),
  getFeedback: (params) => api.get('/admin/feedback', { params }),
  respondFeedback: (id, data) => api.post('/admin/feedback/' + id + '/respond', data),
};

export const emailAPI = {
  getSmtpHealth: () => api.get('/email/smtp-health'),
  getLogs: (params) => api.get('/email/logs', { params }),
  getLog: (id) => api.get('/email/logs/' + id),
  getSubdomain: () => api.get('/email/subdomain'),
  registerSubdomain: (data) => api.post('/email/subdomain/register', data),
  verifySubdomain: () => api.post('/email/subdomain/verify'),
  deleteSubdomain: () => api.delete('/email/subdomain'),
};

export const newsletterAPI = {
  status: (email) => api.get('/newsletter/status', { params: { email } }),
  subscribe: (email, source = 'footer') => api.post('/newsletter/subscribe', { email, source }),
};

export default api;