import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  // DEBUG: log the full request URL for troubleshooting
  try {
    const full = (config.baseURL || '') + (config.url || '');
    // eslint-disable-next-line no-console
    console.debug('[api] request ->', full, config.params || {});
  } catch (e) {
    // ignore
  }

  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
