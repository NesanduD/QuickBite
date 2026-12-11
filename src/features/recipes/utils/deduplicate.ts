import { Recipe } from '../types';

export function deduplicateRecipes(existing: Recipe[], incoming: Recipe[]): Recipe[] {
  const recipeMap = new Map<number, Recipe>();

  for (const item of existing) {
    recipeMap.set(item.id, item);
  }

  for (const item of incoming) {
    if (!recipeMap.has(item.id)) {
      recipeMap.set(item.id, item);
    }
  }

  return Array.from(recipeMap.values());
}