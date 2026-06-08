/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import axios from 'axios';

/**
 * Determine API Base URL.
 * Under standard local testing: 'http://localhost:5000/api'
 * Under AI Studio web preview: we fallback to '/api' to interact seamlessly
 * with the integrated backup dev server we are hosting.
 */
const getBaseURL = () => {
  // Always point to our real MongoDB-backed Express server on port 5000
  return 'http://localhost:5000/api';
};

// Create a configured axios instance with a timeout and the calculated base URL
const API = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // Safe timeout threshold
});

/**
 * Request Interceptor
 * This runs automatically before every API call made by this axios instance.
 * It reads the JWT state from localStorage and attaches it as a Bearer credentials token in headers.
 */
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
