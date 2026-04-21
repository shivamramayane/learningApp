// services/notifications.ts
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { NOTIFICATION_IDS } from '@/constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#6C63FF',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  },

  async scheduleBookmarkMilestone(): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(
      NOTIFICATION_IDS.BOOKMARK_MILESTONE
    ).catch(() => {});

    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDS.BOOKMARK_MILESTONE,
      content: {
        title: '🎉 Bookmark Milestone!',
        body: "You've bookmarked 5+ courses. You're on a learning journey!",
        data: { type: 'bookmark_milestone' },
        color: '#6C63FF',
      },
      trigger: null, // Immediate
    });
  },

  async scheduleDailyReminder(): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(
      NOTIFICATION_IDS.DAILY_REMINDER
    ).catch(() => {});

    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDS.DAILY_REMINDER,
      content: {
        title: '📚 Time to Learn!',
        body: "You haven't opened the app in 24 hours. Continue your learning journey!",
        data: { type: 'daily_reminder' },
        color: '#6C63FF',
      },
      trigger: {
        seconds: 24 * 60 * 60, // 24 hours
        repeats: false,
      },
    });
  },

  async cancelDailyReminder(): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(
      NOTIFICATION_IDS.DAILY_REMINDER
    ).catch(() => {});
  },

  async cancelAll(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },
};
