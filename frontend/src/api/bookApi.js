import api from './axiosInstance';
export const bookApi = {
  search:       (params) => api.get('/books/search',          { params }),
  getById:      (id)     => api.get(`/books/${id}`),
  lookup:       (q)      => api.get(`/books/lookup?q=${q}`),
  create:       (data)   => api.post('/books',                 data),
  update:       (id, d)  => api.put(`/books/${id}`,            d),
  delete:       (id)     => api.delete(`/books/${id}`),
  availability: (id)     => api.get(`/books/${id}/availability`),
};
