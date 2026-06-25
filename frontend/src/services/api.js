import axios from 'axios';

const apiBase = `${import.meta.env.BASE_URL}api`.replace(/([^:]\/)\/+/g, '$1');

const api = axios.create({
  baseURL: apiBase,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message = error.response?.data?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ';
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const loginPath = `${import.meta.env.BASE_URL}login`.replace(/([^:]\/)\/+/g, '$1');
      if (!window.location.pathname.endsWith('/login')) {
        window.location.href = loginPath;
      }
    }
    return Promise.reject(new Error(message));
  },
);

export default api;
