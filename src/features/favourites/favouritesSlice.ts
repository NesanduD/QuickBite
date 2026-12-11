import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { favouritesStorage } from '../../storage/favouritesStorage';

interface FavouritesState {
  ids: string[];
}

const initialState: FavouritesState = {
  ids: [],
};

export const hydrateFavourites = createAsyncThunk('favourites/hydrate', async () => {
  return await favouritesStorage.getIds();
});

export const toggleFavourite = createAsyncThunk(
  'favourites/toggle',
  async (restaurantId: string, { getState }) => {
    const state = getState() as { favourites: FavouritesState };
    const exists = state.favourites.ids.includes(restaurantId);
    const updated = exists
      ? state.favourites.ids.filter(id => id !== restaurantId)
      : [...state.favourites.ids, restaurantId];
    await favouritesStorage.saveIds(updated);
    return updated;
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.ids = action.payload;
      })
      .addCase(toggleFavourite.fulfilled, (state, action) => {
        state.ids = action.payload;
      });
  },
});

export default favouritesSlice.reducer;