import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  popular?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  category: 'All' | 'Burgers' | 'Pizza' | 'Asian' | 'Healthy' | 'Desserts';
  rating: number;
  deliveryTime: string;
  deliveryFee: string;
  address: string;
  image: string;
  isOpen: boolean;
  menu: MenuItem[];
}

interface RestaurantsState {
  items: Restaurant[];
  searchQuery: string;
  selectedCategory: Restaurant['category'];
  loading: boolean;
  error: string | null;
}

const initialState: RestaurantsState = {
  items: [],
  searchQuery: '',
  selectedCategory: 'All',
  loading: false,
  error: null,
};

const restaurantsSlice = createSlice({
  name: 'restaurants',
  initialState,
  reducers: {
    setRestaurantsLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setRestaurants(state, action: PayloadAction<Restaurant[]>) {
      state.items = action.payload;
      state.loading = false;
      state.error = null;
    },
    setRestaurantsError(state, action: PayloadAction<string>) {
      state.error = action.payload;
      state.loading = false;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setSelectedCategory(state, action: PayloadAction<Restaurant['category']>) {
      state.selectedCategory = action.payload;
    },
  },
});

export const {
  setRestaurantsLoading,
  setRestaurants,
  setRestaurantsError,
  setSearchQuery,
  setSelectedCategory,
} = restaurantsSlice.actions;
export default restaurantsSlice.reducer;