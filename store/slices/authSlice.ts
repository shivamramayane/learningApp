// store/slices/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User } from '@/types';
import { authApi } from '@/services/api';
import { secureStorage } from '@/services/secureStorage';
import { storage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // DummyJSON expects username; use 'emilys' style or email
      const response = await authApi.login(email, password);
      
      // Ensure token is converted to string (API returns accessToken)
      const token = response.accessToken ? String(response.accessToken) : null;
      
      if (!token) {
        console.error('Login response:', response);
        return rejectWithValue('No token received from server');
      }
      
      const user: User = {
        id: String(response.id),
        email: response.email,
        name: `${response.firstName} ${response.lastName}`,
        avatar: response.image,
        token: token,
      };
      await secureStorage.set(STORAGE_KEYS.AUTH_TOKEN, token);
      await storage.setObject(STORAGE_KEYS.USER_DATA, user);
      return { user, token };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Login failed';
      return rejectWithValue(message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    { name, email, password }: { name: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authApi.register(name, email, password);
      // After register, auto-login with dummyjson demo credentials
      const loginResponse = await authApi.login('emilys', 'emilyspass');
      
      // Ensure token is converted to string (API returns accessToken)
      const token = loginResponse.accessToken ? String(loginResponse.accessToken) : null;
      
      if (!token) {
        console.error('Register/Login response:', loginResponse);
        return rejectWithValue('No token received from server');
      }
      
      const user: User = {
        id: String(response.id),
        email: email,
        name: name,
        avatar: loginResponse.image,
        token: token,
      };
      await secureStorage.set(STORAGE_KEYS.AUTH_TOKEN, token);
      await storage.setObject(STORAGE_KEYS.USER_DATA, user);
      return { user, token };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      return rejectWithValue(message);
    }
  }
);

export const autoLogin = createAsyncThunk(
  'auth/autoLogin',
  async (_, { rejectWithValue }) => {
    try {
      const token = await secureStorage.get(STORAGE_KEYS.AUTH_TOKEN);
      const userData = await storage.getObject<User>(STORAGE_KEYS.USER_DATA);
      if (!token || !userData) {
        return rejectWithValue('No stored credentials');
      }
      // Validate token by making a test call (optional; skip if not needed)
      return { user: userData, token };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Auto-login failed';
      return rejectWithValue(message);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await secureStorage.delete(STORAGE_KEYS.AUTH_TOKEN);
  await storage.delete(STORAGE_KEYS.USER_DATA);
  // Clear user-specific data
  await storage.delete(STORAGE_KEYS.BOOKMARKS);
  await storage.delete(STORAGE_KEYS.ENROLLED);
  await storage.delete(STORAGE_KEYS.THEME);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    updateUserAvatar(state, action: PayloadAction<string>) {
      if (state.user) {
        state.user.avatar = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Register
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Auto Login
    builder
      .addCase(autoLogin.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(autoLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(autoLogin.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      });

    // Logout
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    });
  },
});

export const { clearError, updateUserAvatar } = authSlice.actions;
export default authSlice.reducer;
