// store/slices/notificationsSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { NotificationState } from '@/types';
import { notificationService } from '@/services/notifications';

const initialState: NotificationState = {
  permissionGranted: false,
  isLoading: false,
};

export const requestNotificationPermissions = createAsyncThunk(
  'notifications/requestPermissions',
  async (_, { rejectWithValue }) => {
    try {
      const granted = await notificationService.requestPermissions();
      if (granted) {
        await notificationService.scheduleDailyReminder();
      }
      return granted;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Permission request failed';
      return rejectWithValue(message);
    }
  }
);

export const triggerBookmarkMilestone = createAsyncThunk(
  'notifications/bookmarkMilestone',
  async (_, { rejectWithValue }) => {
    try {
      await notificationService.scheduleBookmarkMilestone();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Notification failed';
      return rejectWithValue(message);
    }
  }
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(requestNotificationPermissions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(requestNotificationPermissions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.permissionGranted = action.payload;
      })
      .addCase(requestNotificationPermissions.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export default notificationsSlice.reducer;
