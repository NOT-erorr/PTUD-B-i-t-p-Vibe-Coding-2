import api from './axios'

export const readerApi = {
  getAll: (search) => api.get('/readers', { params: { search } }),
  getById: (id) => api.get(`/readers/${id}`),
  create: (data) => api.post('/readers', data),
  update: (id, data) => api.put(`/readers/${id}`, data),
  delete: (id) => api.delete(`/readers/${id}`),
}

