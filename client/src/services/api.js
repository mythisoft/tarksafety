const API_BASE = import.meta.env.VITE_API_URL || '/api';

let inMemoryToken = null;

export const getStoredToken = () => {
  if (inMemoryToken) return inMemoryToken;
  try {
    return window.sessionStorage?.getItem('tark_token') || null;
  } catch {
    return null;
  }
};

export const setStoredToken = (token) => {
  inMemoryToken = token || null;
  try {
    if (token) {
      window.sessionStorage?.setItem('tark_token', token);
    } else {
      window.sessionStorage?.removeItem('tark_token');
    }
  } catch {
    // Ignore storage access errors
  }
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
