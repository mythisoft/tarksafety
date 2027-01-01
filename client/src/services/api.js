const API_BASE = import.meta.env.VITE_API_URL || '/api';

let inMemoryToken = null;

export const getStoredToken = () => inMemoryToken;

export const setStoredToken = (token) => {
  inMemoryToken = token || null;
};

export const apiRequest = async (endpoint, options = {}) => {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
};
