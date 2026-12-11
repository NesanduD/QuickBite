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
    const token = await getItem(TOKEN_KEY);
    const userRaw = await getItem(USER_KEY);
    return {
      token,
      user: userRaw ? (JSON.parse(userRaw) as AuthUser) : null,
    };
  },

  async clearSession() {
    await deleteItem(TOKEN_KEY);
    await deleteItem(USER_KEY);
  },
};