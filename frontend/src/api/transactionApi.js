import api from './axiosInstance';
export const transactionApi = {
  issue:         (data) => api.post('/transactions/issue',          data),
  returnBook:    (id)   => api.post(`/transactions/${id}/return`),
  previewReturn: (id)   => api.get(`/transactions/${id}/return-preview`),
  lookupMember:  (q)    => api.get(`/users/lookup?q=${q}`),
  getAll:        (p)    => api.get('/transactions',                 { params: p }),
  getMyHistory:  ()     => api.get('/transactions/my'),
  getAdminStats: ()     => api.get('/transactions/stats'),
};
