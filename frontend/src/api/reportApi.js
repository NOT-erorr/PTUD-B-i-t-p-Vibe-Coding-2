import api from './axios'

export const reportApi = {
  getTopBorrowed: (limit) =>
    api.get('/reports/top-borrowed', { params: { limit } }),
  getUnreturned: () => api.get('/reports/unreturned'),
  getDashboard: () => api.get('/reports/dashboard'),
}

