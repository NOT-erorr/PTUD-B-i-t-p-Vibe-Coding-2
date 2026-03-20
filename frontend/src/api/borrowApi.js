import api from './axios'

export const borrowApi = {
  getAll: (status) => api.get('/borrow', { params: { status } }),
  getById: (id) => api.get(`/borrow/${id}`),
  borrow: (data) => api.post('/borrow', data),
  returnBook: (id, copyStatus) =>
    api.put(`/borrow/${id}/return`, { copyStatus }),
}

