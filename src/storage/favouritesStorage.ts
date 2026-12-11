import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recipe } from '../features/recipes/types';

const FAVOURITES_KEY = 'quickbite_saved_recipes_v1';
let writeChain: Promise<void> = Promise.resolve();

export const favouritesStorage = {
  async getRecipes(): Promise<Recipe[]> {
    try {
      const raw = await AsyncStorage.getItem(FAVOURITES_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        await AsyncStorage.removeItem(FAVOURITES_KEY);
        return [];
      }
      return parsed as Recipe[];
    } catch {
      await AsyncStorage.removeItem(FAVOURITES_KEY).catch(() => undefined);
      return [];
    }
  },

  saveRecipes(recipes: Recipe[]): Promise<void> {
    const snapshot = [...recipes];
    writeChain = writeChain
      .catch(() => undefined)
      .then(() => AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(snapshot)));
    return writeChain;
  },
};