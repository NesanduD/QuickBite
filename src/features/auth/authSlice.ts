import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { secureStorage } from '../../storage/secureStorage';
import { authApi } from './authApi';
import { AuthUser, LoginPayload, RegisterPayload } from './types';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isHydrated: boolean;
  loading: boolean;
  error: string | null;
  registrationSuccess: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isHydrated: false,
  loading: false,
  error: null,
  registrationSuccess: null,
};

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  return await secureStorage.getSession();
});

export const loginUser = createAsyncThunk('auth/login', async (payload: LoginPayload) => {
  const data = await authApi.login(payload);
  const user: AuthUser = {
    id: data.id,
    firstName: data.firstName,
    lastName: data.lastName,
    username: data.username,
    email: data.email,
    image: data.image,
  };
  await secureStorage.saveSession(data.accessToken, user);
  return { token: data.accessToken, user };
});

export const registerUser = createAsyncThunk('auth/register', async (payload: RegisterPayload) => {
  const created = await authApi.register(payload);
  return `Account "${created.username}" created! Sign in below.`;
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await secureStorage.clearSession();
  } catch {
    // Ensure Redux session clears even if native storage deletion fails
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthMessages(state) {
      state.error = null;
      state.registrationSuccess = null;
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
        state.registrationSuccess = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Login failed';
      })
      .addCase(registerUser.pending, state => {
        state.loading = true;
        state.error = null;
        state.registrationSuccess = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.registrationSuccess = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Registration failed';
      })
      .addCase(logoutUser.fulfilled, state => {
        state.token = null;
        state.user = null;
      })
      .addCase(logoutUser.rejected, state => {
        state.token = null;
        state.user = null;
      });
  },
});

export const { clearAuthMessages } = authSlice.actions;
export default authSlice.reducer;