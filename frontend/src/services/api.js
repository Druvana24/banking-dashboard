import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

const api = axios.create({ baseURL: BASE_URL });

// Attach JWT token to every outgoing request automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirect to login if token is expired or invalid
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const register = (fullName, email, password) =>
  api.post('/auth/register', { fullName, email, password });

// Accounts
export const getAccounts = () => api.get('/accounts');

// Transactions
export const transfer = (data) => api.post('/transactions/transfer', data);

export const getTransactions = (accountId, page = 0, size = 10) =>
  api.get(`/transactions/account/${accountId}?page=${page}&size=${size}`);

export const getInsights = (accountId) =>
  api.get(`/transactions/insights/${accountId}`);

export const exportStatement = (accountId) =>
  api.get(`/transactions/export/${accountId}`, { responseType: 'blob' });
