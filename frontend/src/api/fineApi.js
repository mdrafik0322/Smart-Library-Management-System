import api from './axiosInstance';
export const fineApi = {
  getAll:         (p)  => api.get('/fines',              { params: p }),
  getMy:          ()   => api.get('/fines/my'),
  waive:          (id) => api.post(`/fines/${id}/waive`),
  collect:        (d)  => api.post('/fines/collect',      d),
  downloadReport: (from, to) => api.get('/fines/report/pdf',
    { params: { from, to }, responseType: 'blob' }),
};
