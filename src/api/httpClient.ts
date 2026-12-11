import { create } from 'axios';
import { secureStorage } from '../storage/secureStorage';

export const httpClient = create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});