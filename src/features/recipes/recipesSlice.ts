import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { recipesApi } from './recipesApi';
import { Recipe } from './types';
import { deduplicateRecipes } from './utils/deduplicate';

export type FeedStatus = 'idle' | 'loading' | 'loadingMore' | 'refreshing' | 'error';

interface RecipesState {
  items: Recipe[];
  skip: number;
  limit: number;
  total: number;
  status: FeedStatus;
  error: string | null;
  hasMore: boolean;
  selectedRecipe: Recipe | null;
  selectedStatus: 'idle' | 'loading' | 'error';
  selectedError: string | null;
}

const initialState: RecipesState = {
  items: [],
  skip: 0,
  limit: 10,
  total: 0,
  status: 'idle',
  error: null,
  hasMore: true,
  selectedRecipe: null,
  selectedStatus: 'idle',
  selectedError: null,
};

export interface FetchRecipesArgs {
  skip: number;
  isRefresh?: boolean;
}

export const fetchRecipes = createAsyncThunk(
  'recipes/fetchRecipes',
  async ({ skip }: FetchRecipesArgs, { getState }) => {
    const state = getState() as { recipes: RecipesState };
    return await recipesApi.getRecipes(state.recipes.limit, skip);
  },
);

export const fetchRecipeById = createAsyncThunk(
  'recipes/fetchRecipeById',
  async (recipeId: number) => {
    return await recipesApi.getRecipeById(recipeId);
  },
);

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchRecipes.pending, (state, action) => {
        const { skip, isRefresh } = action.meta.arg;
        state.error = null;
        if (isRefresh) {
          state.status = 'refreshing';
        } else if (skip === 0 && state.items.length === 0) {
          state.status = 'loading';
        } else {
          state.status = 'loadingMore';
        }
      })
      .addCase(fetchRecipes.fulfilled, (state, action) => {
        const { skip, isRefresh } = action.meta.arg;
        const incoming = action.payload.recipes;
        const nextSkip = action.payload.skip + action.payload.limit;

        if (isRefresh || skip === 0) {
          state.items = deduplicateRecipes([], incoming);
        } else {
          state.items = deduplicateRecipes(state.items, incoming);
        }

        state.total = action.payload.total;
        state.skip = nextSkip;
        state.hasMore = nextSkip < action.payload.total && incoming.length > 0;
        state.status = 'idle';
      })
      .addCase(fetchRecipes.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message || 'Unable to load recipes';
      })
      .addCase(fetchRecipeById.pending, state => {
        state.selectedStatus = 'loading';
        state.selectedError = null;
      })
      .addCase(fetchRecipeById.fulfilled, (state, action) => {
        state.selectedStatus = 'idle';
        state.selectedRecipe = action.payload;
      })
      .addCase(fetchRecipeById.rejected, (state, action) => {
        state.selectedStatus = 'error';
        state.selectedError = action.error.message || 'Unable to load recipe details';
      });
  },
});

export default recipesSlice.reducer;