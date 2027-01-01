import api from './api';

export const getContent = (key) => api.get('/content/' + key);
export const getContents = () => api.get('/content');
export const saveContent = (data) => api.put('/content', data);
export const saveAboutContent = (data) => {
	const formData = new FormData();

	Object.entries(data).forEach(([key, value]) => {
		if (key === 'image') {
			if (value instanceof File) formData.append('image', value);
			else if (value) formData.append('image', value);
		} else if (key === 'items' || key === 'pillars') {
			formData.append(key, JSON.stringify(value || []));
		} else if (value !== undefined && value !== null) {
			formData.append(key, String(value));
		}
	});

	return api.put('/content/about', formData);
};
export const deleteContent = (key) => api.delete('/content/' + key);

