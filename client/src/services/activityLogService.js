import api from './api';

export const getLogs = (params) => api.get('/activity-logs', { params });
export const getLogById = (id) => api.get(`/activity-logs/${id}`);
export const createLog = (data) => api.post('/activity-logs', data);
export const updateLog = (id, data) => api.patch(`/activity-logs/${id}`, data);
export const deleteLog = (id) => api.delete(`/activity-logs/${id}`);
export const deleteLogsBulk = (ids) => api.post('/activity-logs/bulk/delete', { ids });
export const getLogStats = () => api.get('/activity-logs/stats');