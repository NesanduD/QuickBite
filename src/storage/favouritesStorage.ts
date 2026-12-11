import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recipe } from '../features/recipes/types';

const FAVOURITES_KEY = 'quickbite_saved_recipes_v1';

export const favouritesStorage = {
  async getRecipes(): Promise<Recipe[]> {
    const raw = await AsyncStorage.getItem(FAVOURITES_KEY);
    return raw ? (JSON.parse(raw) as Recipe[]) : [];
  },

  async saveRecipes(recipes: Recipe[]): Promise<void> {
    await AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(recipes));
  },
};