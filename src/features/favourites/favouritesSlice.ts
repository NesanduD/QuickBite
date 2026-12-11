import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { favouritesStorage } from '../../storage/favouritesStorage';
import { Recipe } from '../recipes/types';

interface FavouritesState {
  items: Recipe[];
}

const initialState: FavouritesState = {
  items: [],
};

export const hydrateFavourites = createAsyncThunk('favourites/hydrate', async () => {
  return await favouritesStorage.getRecipes();
});

export const toggleFavourite = createAsyncThunk(
  'favourites/toggle',
  async (recipe: Recipe, { getState }) => {
    const state = getState() as { favourites: FavouritesState };
    const exists = state.favourites.items.some(item => item.id === recipe.id);
    const updated = exists
      ? state.favourites.items.filter(item => item.id !== recipe.id)
      : [recipe, ...state.favourites.items];
    await favouritesStorage.saveRecipes(updated);
    return updated;
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavouriteSync(state, action: PayloadAction<Recipe>) {
      const exists = state.items.some(item => item.id === action.payload.id);
      state.items = exists
        ? state.items.filter(item => item.id !== action.payload.id)
        : [action.payload, ...state.items];
    },
    setFavourites(state, action: PayloadAction<Recipe[]>) {
      state.items = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(toggleFavourite.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const { toggleFavouriteSync, setFavourites } = favouritesSlice.actions;
export default favouritesSlice.reducer;