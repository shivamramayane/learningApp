// store/slices/preferencesSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { storage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';

export interface UserPreferences {
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
  language: string;
  autoplayVideos: boolean;
  downloadOnWifiOnly: boolean;
  fontSize: 'small' | 'medium' | 'large';
}

interface PreferencesState {
  preferences: UserPreferences;
  isLoading: boolean;
  isHydrated: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  notificationsEnabled: true,
  language: 'en',
  autoplayVideos: true,
  downloadOnWifiOnly: true,
  fontSize: 'medium',
};

const initialState: PreferencesState = {
  preferences: DEFAULT_PREFERENCES,
  isLoading: false,
  isHydrated: false,
};

export const loadPreferences = createAsyncThunk(
  'preferences/load',
  async () => {
    const saved = await storage.getObject<UserPreferences>(STORAGE_KEYS.THEME);
    return saved ?? DEFAULT_PREFERENCES;
  }
);

export const savePreferences = createAsyncThunk(
  'preferences/save',
  async (prefs: UserPreferences) => {
    await storage.setObject(STORAGE_KEYS.THEME, prefs);
    return prefs;
  }
);

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    updatePreference<K extends keyof UserPreferences>(
      state: PreferencesState,
      action: PayloadAction<{ key: K; value: UserPreferences[K] }>
    ) {
      state.preferences[action.payload.key] = action.payload.value;
      // Persist immediately
      storage.setObject(STORAGE_KEYS.THEME, state.preferences);
    },
    resetPreferences(state) {
      state.preferences = DEFAULT_PREFERENCES;
      storage.setObject(STORAGE_KEYS.THEME, DEFAULT_PREFERENCES);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPreferences.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadPreferences.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isHydrated = true;
        state.preferences = action.payload;
      })
      .addCase(loadPreferences.rejected, (state) => {
        state.isLoading = false;
        state.isHydrated = true;
      })
      .addCase(savePreferences.fulfilled, (state, action) => {
        state.preferences = action.payload;
      });
  },
});

export const { updatePreference, resetPreferences } = preferencesSlice.actions;
export default preferencesSlice.reducer;
