import axios from 'axios';
import { secureStorage } from '../storage/secureStorage';

export const httpClient = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use(async config => {
  const { token } = await secureStorage.getSession();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});