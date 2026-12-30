import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('studyflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRoute =
      error.config?.url?.includes('/auth/login') ||
      error.config?.url?.includes('/auth/register');

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem('studyflow_token');
      localStorage.removeItem('studyflow_user');
      window.dispatchEvent(new Event('studyflow:unauthorized'));
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please try again.'
        : error.message === 'Network Error'
        ? 'Unable to connect to the server. Please check if the backend is running.'
        : 'Something went wrong. Please try again.');

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.errors = error.response?.data?.errors || [];
    return Promise.reject(normalizedError);
  }
);

export default api;
