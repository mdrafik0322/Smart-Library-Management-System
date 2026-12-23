import api from './axiosInstance';
export const reservationApi = {
  getAll:  ()    => api.get('/reservations'),
  reserve: (d)   => api.post('/reservations',         d),
  cancel:  (id)  => api.patch(`/reservations/${id}/cancel`),
  getMy:   ()    => api.get('/reservations/my'),
};
