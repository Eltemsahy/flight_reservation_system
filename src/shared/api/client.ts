import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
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

export const handleApiError = (error: unknown): never => {
  if (axios.isCancel(error)) throw error;
  if (axios.isAxiosError<Record<string, unknown>>(error)) {
    const responseData = error.response?.data;
    const message = responseData && (
      responseData.message ?? responseData.details ?? responseData.detail
    );
    throw new Error(typeof message === 'string' ? message : error.message);
  }
  if (error instanceof Error) throw error;
  throw new Error('An unexpected API error occurred');
};

export const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;
