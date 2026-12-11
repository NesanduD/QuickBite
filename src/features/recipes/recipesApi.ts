import axios from 'axios';
import { httpClient } from '../../api/httpClient';
import { PaginatedRecipesResponse, Recipe } from './types';

function extractError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const msg = (error.response?.data as { message?: string } | undefined)?.message;
    if (msg) {
      return msg;
    }
  }
  return error instanceof Error ? error.message : fallback;
}

export const recipesApi = {
  async getRecipes(limit: number, skip: number): Promise<PaginatedRecipesResponse> {
    try {
      const response = await httpClient.get<PaginatedRecipesResponse>('/recipes', {
        params: { limit, skip },
      });
      return response.data;
    } catch (error) {
      throw new Error(extractError(error, 'Failed to load recipes. Check your connection.'));
    }
  },

  async getRecipeById(recipeId: number): Promise<Recipe> {
    try {
      const response = await httpClient.get<Recipe>(`/recipes/${recipeId}`);
      return response.data;
    } catch (error) {
      throw new Error(extractError(error, 'Failed to load recipe details.'));
    }
  },
};