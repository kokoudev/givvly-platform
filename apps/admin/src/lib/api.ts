import axios from 'axios'

const API_BASE_URL = '/api/v1'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // MODE TEST: 30s — Production: réduire à 10000
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor pour ajouter le token d'authentification
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Admin API calls
export const adminApi = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Users
  getUsers: (params?: { page?: number; limit?: number; search?: string; status?: string; role?: string; kyc_status?: string }) =>
    api.get('/admin/users', { params }),
  getUser: (id: string) => api.get(`/admin/users/${id}`),
  banUser: (id: string, reason: string) => api.post(`/admin/users/${id}/ban`, { reason }),
  unbanUser: (id: string) => api.post(`/admin/users/${id}/unban`),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  permanentlyDeleteUser: (id: string) => api.delete(`/admin/users/${id}/permanent`),

  // KYC
  getPendingKYC: () => api.get('/admin/kyc/pending'),
  getVerifiedKYC: () => api.get('/admin/kyc/verified'),
  approveKYC: (id: string) => api.post(`/admin/kyc/${id}/approve`),
  rejectKYC: (id: string, reason: string) => api.post(`/admin/kyc/${id}/reject`, { reason }),

  // Campaigns
  getCampaigns: (params?: { page?: number; limit?: number; search?: string; status?: string; category?: string }) =>
    api.get('/admin/campaigns', { params }),
  getCampaign: (id: string) => api.get(`/admin/campaigns/${id}`),
  banCampaign: (id: string, reason: string) => api.post(`/admin/campaigns/${id}/ban`, { reason }),
  restoreCampaign: (id: string) => api.post(`/admin/campaigns/${id}/restore`),
  deleteCampaign: (id: string) => api.delete(`/admin/campaigns/${id}`),
  permanentlyDeleteCampaign: (id: string) => api.delete(`/admin/campaigns/${id}/permanent`),
  updateCampaign: (id: string, data: any) => api.put(`/admin/campaigns/${id}`, data),

  // Donations
  getDonations: (params?: { campaign_id?: string; page?: number; limit?: number }) =>
    api.get('/admin/donations', { params }),

  // Reports
  getReports: () => api.get('/admin/reports'),
  resolveReport: (id: string, resolution: string, adminNote: string) =>
    api.post(`/admin/reports/${id}/resolve`, { resolution, admin_note: adminNote }),

  // User premium status
  updateUserPremiumStatus: (id: string, isPremium: boolean) =>
    api.post(`/admin/users/${id}/premium`, { isPremium }),
}
