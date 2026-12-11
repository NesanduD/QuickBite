import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { httpClient } from '../../api/httpClient';
import { DummyJsonLoginResponse, LoginPayload, RegisterPayload } from './types';
import { isAxiosError } from 'axios';

const SIMULATED_USERS_KEY = 'quickbite_simulated_users_v1';

interface StoredSimulatedUser extends RegisterPayload {
  id: number;
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const serverMsg = (error.response?.data as { message?: string } | undefined)?.message;
    if (serverMsg) {
      return serverMsg;
    }
  }
  return error instanceof Error ? error.message : fallback;
}

export const authApi = {
  async login(payload: LoginPayload): Promise<DummyJsonLoginResponse> {
    const username = payload.username.trim();
    try {
      const response = await httpClient.post<DummyJsonLoginResponse>('/auth/login', {
        username,
        password: payload.password,
        expiresInMins: 60,
      });
      return response.data;
    } catch (error) {
      const raw = await AsyncStorage.getItem(SIMULATED_USERS_KEY);
      const localUsers: StoredSimulatedUser[] = raw ? JSON.parse(raw) : [];
      const matched = localUsers.find(
        u => u.username.toLowerCase() === username.toLowerCase() && u.password === payload.password,
      );

      if (matched) {
        return {
          id: matched.id,
          firstName: matched.firstName,
          lastName: matched.lastName,
          username: matched.username,
          email: matched.email,
          accessToken: `sim_token_${matched.username}_${Date.now()}`,
          refreshToken: `sim_refresh_${matched.username}_${Date.now()}`,
        };
      }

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

      const raw = await AsyncStorage.getItem(SIMULATED_USERS_KEY);
      const localUsers: StoredSimulatedUser[] = raw ? JSON.parse(raw) : [];
      const filtered = localUsers.filter(
        u => u.username.toLowerCase() !== payload.username.trim().toLowerCase(),
      );
      filtered.push({
        id: response.data.id ?? Date.now(),
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        username: payload.username.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
      });
      await AsyncStorage.setItem(SIMULATED_USERS_KEY, JSON.stringify(filtered));

      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Registration failed. Please try again.'));
    }
  },
};