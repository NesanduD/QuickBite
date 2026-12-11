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
  async (_recipe: Recipe, { getState }) => {
    const state = getState() as { favourites: FavouritesState };
    await favouritesStorage.saveRecipes(state.favourites.items);
    return state.favourites.items;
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
      .addCase(toggleFavourite.pending, (state, action) => {
        const recipe = action.meta.arg;
        const exists = state.items.some(item => item.id === recipe.id);
        state.items = exists
          ? state.items.filter(item => item.id !== recipe.id)
          : [recipe, ...state.items];
      });
  },
});

export const { toggleFavouriteSync, setFavourites } = favouritesSlice.actions;
export default favouritesSlice.reducer;