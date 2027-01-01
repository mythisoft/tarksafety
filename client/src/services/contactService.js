import api from './api';

export const getContacts = () => api.get('/contact');
export const updateContact = (id, data) => api.patch('/contact/' + id, data);
export const deleteContact = (id) => api.delete('/contact/' + id);
