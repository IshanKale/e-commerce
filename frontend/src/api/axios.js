import axios from 'axios';

if (!import.meta.env.VITE_API_URL) {
  console.error('VITE_API_URL is not configured');
}

const getBaseURL = () => {
  return import.meta.env.VITE_API_URL;
};

// Create a configured axios instance with a timeout and the calculated base URL
const API = axios.create({
  baseURL: getBaseURL() + '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // Safe timeout threshold
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('shopnow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
