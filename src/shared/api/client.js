import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_POSTGREST_URL || 'http://localhost:3000',
  headers: {
    'Accept-Profile': 'api',
    'Content-Profile': 'api',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const handleApiError = (error) => {
  if (axios.isCancel(error)) throw error;
  const message = error.response?.data?.message
    || error.response?.data?.details
    || error.response?.data?.detail
    || error.message;
  throw new Error(message);
};
