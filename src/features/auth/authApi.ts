import axios from 'axios';
import { httpClient } from '../../api/httpClient';
import { DummyJsonLoginResponse, LoginPayload, RegisterPayload } from './types';

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const serverMsg = (error.response?.data as { message?: string } | undefined)?.message;
    if (serverMsg) {
      return serverMsg;
    }
  }
  return error instanceof Error ? error.message : fallback;
}

export const authApi = {
  async login(payload: LoginPayload): Promise<DummyJsonLoginResponse> {
    try {
      const response = await httpClient.post<DummyJsonLoginResponse>('/auth/login', {
        username: payload.username.trim(),
        password: payload.password,
        expiresInMins: 60,
      });
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Invalid username or password'));
    }
  },

  async register(payload: RegisterPayload): Promise<{ id: number; username: string }> {
    try {
      const response = await httpClient.post<{ id: number; username: string }>('/users/add', {
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        username: payload.username.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
      });
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Registration failed. Please try again.'));
    }
  },
};