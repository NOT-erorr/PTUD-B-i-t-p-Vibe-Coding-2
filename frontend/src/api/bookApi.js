import api from './axios'

export const bookApi = {
  // Categories
  getCategories: () => api.get('/books/categories'),
  getCategoryById: (id) => api.get(`/books/categories/${id}`),
  createCategory: (data) => api.post('/books/categories', data),
  updateCategory: (id, data) => api.put(`/books/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/books/categories/${id}`),

  // Titles
  getTitles: (search) => api.get('/books/titles', { params: { search } }),
  getTitleById: (id) => api.get(`/books/titles/${id}`),
  createTitle: (data) => api.post('/books/titles', data),
  updateTitle: (id, data) => api.put(`/books/titles/${id}`, data),
  deleteTitle: (id) => api.delete(`/books/titles/${id}`),

  // Copies
  createCopy: (data) => api.post('/books/copies', data),
  updateCopyStatus: (id, status) =>
    api.put(`/books/copies/${id}/status`, { status }),
  deleteCopy: (id) => api.delete(`/books/copies/${id}`),
}

