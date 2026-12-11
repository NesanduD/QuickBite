import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { AuthUser } from '../features/auth/types';

const TOKEN_KEY = 'quickbite_access_token';
const USER_KEY = 'quickbite_auth_user';

async function setItem(key: string, value: string) {
  if (Platform.OS === 'web') {
    window.localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return window.localStorage.getItem(key);
  }
  return await SecureStore.getItemAsync(key);
}

async function deleteItem(key: string) {
  if (Platform.OS === 'web') {
    window.localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const secureStorage = {
  async saveSession(token: string, user: AuthUser) {
    await setItem(TOKEN_KEY, token);
    await setItem(USER_KEY, JSON.stringify(user));
  },

  async getSession(): Promise<{ token: string | null; user: AuthUser | null }> {
    try {
      const token = await getItem(TOKEN_KEY);
      const userRaw = await getItem(USER_KEY);
      if (!token) {
        return { token: null, user: null };
      }
      if (!userRaw) {
        return { token, user: null };
      }
      const parsed: unknown = JSON.parse(userRaw);
      if (typeof parsed !== 'object' || parsed === null || !('username' in parsed)) {
        await this.clearSession();
        return { token: null, user: null };
      }
      return { token, user: parsed as AuthUser };
    } catch {
      await this.clearSession();
      return { token: null, user: null };
    }
  },

  async clearSession() {
    await Promise.allSettled([deleteItem(TOKEN_KEY), deleteItem(USER_KEY)]);
  },
};