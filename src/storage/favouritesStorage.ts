import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVOURITES_KEY = 'quickbite_favourites_ids';

export const favouritesStorage = {
  async getIds(): Promise<string[]> {
    const raw = await AsyncStorage.getItem(FAVOURITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  },

  async saveIds(ids: string[]): Promise<void> {
    await AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(ids));
  },
};