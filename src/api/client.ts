import axios from 'axios';
import { secureStorage } from '../storage/secureStorage';

export const apiClient = axios.create({
  baseURL: 'https://www.themealdb.com/api/json/v1/1',
  timeout: 8000,
});

apiClient.interceptors.request.use(async config => {
  const { token } = await secureStorage.getSession();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});