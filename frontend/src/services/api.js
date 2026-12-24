import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

// Instance Axios centralisée compatible dev local et Cloud Vercel/Render (Séances 7, 8, 9)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Intercepteur de requête : injecte automatiquement Authorization: Bearer <token>
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur de réponse : déconnexion automatique sur HTTP 401 (Séance 8 - Challenge 2)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthForm =
      requestUrl.includes('/users/login') ||
      requestUrl.includes('/users/update-password');

    if (error.response?.status === 401 && !isAuthForm) {
      store.dispatch(logout());
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
