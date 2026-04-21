// app/index.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { autoLogin } from '@/store/slices/authSlice';
import { loadBookmarks, loadEnrolled } from '@/store/slices/coursesSlice';
import { requestNotificationPermissions } from '@/store/slices/notificationsSlice';
import { loadPreferences } from '@/store/slices/preferencesSlice';
import { COLORS } from '@/constants';

export default function IndexScreen() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const init = async () => {
      // Hydrate all persisted state in parallel
      await Promise.all([
        dispatch(loadPreferences()),
        dispatch(loadBookmarks()),
        dispatch(loadEnrolled()),
        dispatch(requestNotificationPermissions()),
      ]);

      const result = await dispatch(autoLogin());

      if (autoLogin.fulfilled.match(result)) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/auth/login');
      }
    };
    init();
  }, []);

  return (
    <LinearGradient
      colors={['#0F0F1A', '#1A1A2E', '#16213E']}
      style={styles.container}
    >
      <View style={styles.logoWrap}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.accent]}
          style={styles.logoGradient}
        >
          <Ionicons name="book" size={40} color="#fff" />
        </LinearGradient>
        <Text style={styles.appName}>LearnApp</Text>
        <Text style={styles.tagline}>Knowledge Unlocked</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoWrap: { alignItems: 'center', gap: 12 },
  logoGradient: {
    width: 90,
    height: 90,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  appName: { color: '#fff', fontSize: 36, fontWeight: '900', letterSpacing: -0.5 },
  tagline: {
    color: COLORS.textSecondary,
    fontSize: 15,
    letterSpacing: 2,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
});
