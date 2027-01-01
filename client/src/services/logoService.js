import api from './api';

export const getLogos = (params) => api.get('/logos', { params });
export const createLogo = (data) => api.post('/logos', data);
export const updateLogo = (id, data) => api.put('/logos/' + id, data);
export const deleteLogo = (id) => api.delete('/logos/' + id);