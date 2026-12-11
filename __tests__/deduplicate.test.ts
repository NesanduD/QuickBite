import { deduplicateRecipes } from '../src/features/recipes/utils/deduplicate';
import { Recipe } from '../src/features/recipes/types';

const makeRecipe = (id: number, name: string): Recipe => ({
  id,
  name,
  ingredients: ['Salt', 'Pepper'],
  instructions: ['Mix and cook'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  servings: 2,
  difficulty: 'Easy',
  cuisine: 'Italian',
  caloriesPerServing: 320,
  tags: ['Quick'],
  image: `https://cdn.dummyjson.com/recipe-images/${id}.webp`,
  rating: 4.8,
  reviewCount: 24,
  mealType: ['Dinner'],
});

describe('deduplicateRecipes', () => {
  it('appends new recipes and removes duplicate IDs while preserving order', () => {
    const existing = [makeRecipe(1, 'Classic Margherita Pizza'), makeRecipe(2, 'Vegetarian Stir-Fry')];
    const incoming = [
      makeRecipe(2, 'Vegetarian Stir-Fry Duplicate'),
      makeRecipe(3, 'Chocolate Chip Cookies'),
      makeRecipe(4, 'Chicken Alfredo Pasta'),
    ];

    const merged = deduplicateRecipes(existing, incoming);

    expect(merged.map(r => r.id)).toEqual([1, 2, 3, 4]);
    expect(merged[1].name).toBe('Vegetarian Stir-Fry');
  });

  it('returns incoming list cleanly when existing list is empty', () => {
    const incoming = [makeRecipe(10, 'Tomato Basil Soup'), makeRecipe(10, 'Duplicate Soup')];
    const merged = deduplicateRecipes([], incoming);

    expect(merged).toHaveLength(1);
    expect(merged[0].id).toBe(10);
  });
});