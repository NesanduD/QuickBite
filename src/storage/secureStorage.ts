import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'quickbite_auth_token';
const USER_KEY = 'quickbite_auth_user';

export const secureStorage = {
  async saveSession(token: string, user: { id: string; name: string; email: string }) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  },

  async getSession() {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    const userRaw = await SecureStore.getItemAsync(USER_KEY);
    return {
      token,
      user: userRaw ? (JSON.parse(userRaw) as { id: string; name: string; email: string }) : null,
    };
  },

  async clearSession() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  },
};