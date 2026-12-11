jest.mock('../src/storage/favouritesStorage', () => ({
  favouritesStorage: {
    getRecipes: jest.fn().mockResolvedValue([]),
    saveRecipes: jest.fn().mockResolvedValue(undefined),
  },
}));

import favouritesReducer, {
  setFavourites,
  toggleFavouriteSync,
} from '../src/features/favourites/favouritesSlice';
import { Recipe } from '../src/features/recipes/types';

const sampleRecipe: Recipe = {
  id: 7,
  name: 'Tomato Bruschetta',
  ingredients: ['Tomatoes', 'Basil', 'Baguette'],
  instructions: ['Toast bread', 'Top with tomatoes'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 5,
  servings: 4,
  difficulty: 'Easy',
  cuisine: 'Italian',
  caloriesPerServing: 180,
  tags: ['Appetizer'],
  image: 'https://cdn.dummyjson.com/recipe-images/7.webp',
  rating: 4.7,
  reviewCount: 19,
  mealType: ['Snack'],
};

describe('favouritesSlice reducer', () => {
  it('adds a recipe when toggled on', () => {
    const nextState = favouritesReducer({ items: [] }, toggleFavouriteSync(sampleRecipe));
    expect(nextState.items).toHaveLength(1);
    expect(nextState.items[0].id).toBe(7);
  });

  it('removes a recipe when toggled off', () => {
    const nextState = favouritesReducer(
      { items: [sampleRecipe] },
      toggleFavouriteSync(sampleRecipe),
    );
    expect(nextState.items).toHaveLength(0);
  });

  it('hydrates persisted recipes via setFavourites', () => {
    const nextState = favouritesReducer({ items: [] }, setFavourites([sampleRecipe]));
    expect(nextState.items).toEqual([sampleRecipe]);
  });
});