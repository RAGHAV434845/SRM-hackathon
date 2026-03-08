import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE.startsWith('http') ? API_BASE : '',
  headers: { 'Content-Type': 'application/json' }
})

// Attach JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gigcredit_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('gigcredit_token')
      localStorage.removeItem('gigcredit_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getMe: () => api.get('/api/auth/me'),
  updateProfile: (data) => api.put('/api/auth/profile', data),
  verifyPhone: (data) => api.post('/api/auth/verify-phone', data),
  verifyAadhaar: (data) => api.post('/api/auth/verify-aadhaar', data),
}

// Scoring
export const scoringAPI = {
  calculateScore: (data) => api.post('/api/scoring/calculate-score', data),
  simulateScore: (data) => api.post('/api/scoring/simulate-score', data),
  predictApproval: (data) => api.post('/api/scoring/predict-approval', data),
  getFinancialHealth: () => api.get('/api/scoring/financial-health'),
  getTrustScore: () => api.get('/api/scoring/trust-score'),
  getImprovementPlan: () => api.get('/api/scoring/improvement-plan'),
}

// Loans
export const loanAPI = {
  getProducts: () => api.get('/api/loans/products'),
  apply: (data) => api.post('/api/loans/apply', data),
  getApplications: () => api.get('/api/loans/applications'),
  getMyLoans: () => api.get('/api/loans/my-loans'),
  getHistory: () => api.get('/api/loans/history'),
  getLoan: (id) => api.get(`/api/loans/${id}`),
}

// Payments
export const paymentAPI = {
  createOrder: (data) => api.post('/api/payments/create-order', data),
  verifyPayment: (data) => api.post('/api/payments/verify', data),
  payEMI: (data) => api.post('/api/payments/pay-emi', data),
  getHistory: (loanId) => api.get(`/api/payments/history/${loanId}`),
  getAllPayments: () => api.get('/api/payments/all'),
}

// Bank
export const bankAPI = {
  getDashboard: () => api.get('/api/bank/dashboard'),
  getApplications: (status) => api.get('/api/bank/applications', { params: { status } }),
  reviewApplication: (appId, data) => api.post('/api/bank/review-application', { application_id: appId, ...data }),
  getRiskAnalysis: (userId) => api.get(`/api/bank/risk-analysis/${userId}`),
  flagRisk: (data) => api.post('/api/bank/flag-risk', data),
}

// Admin
export const adminAPI = {
  getDashboard: () => api.get('/api/admin/dashboard'),
  getUsers: (role) => api.get('/api/admin/users', { params: { role } }),
  manageUser: (data) => api.post('/api/admin/users/manage', data),
  getBanks: () => api.get('/api/admin/banks'),
  addBank: (data) => api.post('/api/admin/banks', data),
  getFraudMonitoring: () => api.get('/api/admin/fraud-monitoring'),
  getAnalytics: () => api.get('/api/admin/analytics'),
}

export default api
