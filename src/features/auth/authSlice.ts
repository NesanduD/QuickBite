import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { secureStorage } from '../../storage/secureStorage';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isHydrated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isHydrated: false,
  loading: false,
  error: null,
};

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  return await secureStorage.getSession();
});

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }) => {
    await new Promise<void>(resolve => setTimeout(resolve, 600));
    const name = payload.email.split('@')[0] || 'Foodie';
    const session = {
      token: `qb_jwt_${Date.now()}`,
      user: {
        id: 'usr_101',
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email: payload.email.trim().toLowerCase(),
      },
    };
    await secureStorage.saveSession(session.token, session.user);
    return session;
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: { name: string; email: string; password: string }) => {
    await new Promise<void>(resolve => setTimeout(resolve, 600));
    const session = {
      token: `qb_jwt_${Date.now()}`,
      user: {
        id: `usr_${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
      },
    };
    await secureStorage.saveSession(session.token, session.user);
    return session;
  },
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await secureStorage.clearSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isHydrated = true;
      })
      .addCase(hydrateAuth.rejected, state => {
        state.isHydrated = true;
      })
      .addCase(loginUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Login failed';
      })
      .addCase(registerUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Registration failed';
      })
      .addCase(logoutUser.fulfilled, state => {
        state.token = null;
        state.user = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;