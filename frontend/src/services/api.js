import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  timeout: 10000,
});

// Request Interceptor: Inject JWT Token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('taskflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Capture fallback DB mode and handle unauthorized access
API.interceptors.response.use(
  (response) => {
    const isFallback = response.headers['x-database-fallback'] === 'true';
    if (isFallback) {
      window.dispatchEvent(new CustomEvent('database-fallback-active', { detail: true }));
    } else {
      window.dispatchEvent(new CustomEvent('database-fallback-active', { detail: false }));
    }
    return response;
  },
  (error) => {
    if (error.response) {
      // Read fallback header from error response too
      const isFallback = error.response.headers['x-database-fallback'] === 'true';
      if (isFallback) {
        window.dispatchEvent(new CustomEvent('database-fallback-active', { detail: true }));
      }

      // If token is invalid or expired, trigger logout
      if (error.response.status === 401) {
        localStorage.removeItem('taskflow_token');
        localStorage.removeItem('taskflow_user');
        window.dispatchEvent(new CustomEvent('unauthorized-session-expired'));
      }
    }
    return Promise.reject(error);
  }
);

export default API;
