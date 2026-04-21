// app/(tabs)/profile.tsx
import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, Image,
  TouchableOpacity, Alert, Switch,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { logoutUser, updateUserAvatar } from '@/store/slices/authSlice';
import { updatePreference } from '@/store/slices/preferencesSlice';
import { StatCard } from '@/components/ui/StatCard';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { COLORS } from '@/constants';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { enrolledIds, bookmarkedIds, courses } = useAppSelector((s) => s.courses);
  const preferences = useAppSelector((s) => s.preferences.preferences);
  const { isOnline, recheck } = useNetworkStatus();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await dispatch(logoutUser());
          router.replace('/auth/login');
        },
      },
    ]);
  };

  const completionRate =
    courses.length > 0
      ? Math.floor((enrolledIds.length / courses.length) * 100)
      : 0;

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Banner */}
            <LinearGradient
              colors={[COLORS.primary + '33', 'transparent']}
              style={styles.banner}
            >
              <View style={styles.avatarSection}>
                <View style={styles.avatarWrapper}>
                  {user?.avatar ? (
                    <Image source={{ uri: user.avatar }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Ionicons name="person" size={36} color={COLORS.primary} />
                    </View>
                  )}
                  <View style={styles.editBadge}>
                    <Ionicons name="camera" size={12} color="#fff" />
                  </View>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{user?.name ?? 'Learner'}</Text>
                  <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
                  <View style={styles.memberBadge}>
                    <Ionicons name="star" size={12} color="#FFD700" />
                    <Text style={styles.memberText}>Pro Member</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>

            {/* Stats */}
            <View style={styles.statsRow}>
              <StatCard 
                label="Enrolled" 
                value={enrolledIds.length} 
                iconName="book-outline" 
                color={COLORS.primary}
                onPress={() => router.push('/(tabs)/home?filter=Enrolled')}
              />
              <StatCard 
                label="Saved" 
                value={bookmarkedIds.length} 
                iconName="bookmark-outline" 
                color={COLORS.secondary}
                onPress={() => router.push('/(tabs)/bookmarks')}
              />
              <StatCard 
                label="Progress" 
                value={`${completionRate}%`} 
                iconName="trending-up-outline" 
                color={COLORS.accent} 
              />
            </View>

            {/* Account */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account</Text>
              <SettingRow icon="person-outline" label="Edit Profile" onPress={() => Alert.alert('Coming Soon')} />
              <SettingRow icon="key-outline" label="Change Password" onPress={() => Alert.alert('Coming Soon')} />
            </View>

            {/* Preferences — all backed by Redux + persisted storage */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Preferences</Text>

              <ToggleRow
                icon="notifications-outline"
                label="Push Notifications"
                value={preferences.notificationsEnabled}
                onToggle={(v) => dispatch(updatePreference({ key: 'notificationsEnabled', value: v }))}
              />
              <ToggleRow
                icon="play-circle-outline"
                label="Autoplay Videos"
                value={preferences.autoplayVideos}
                onToggle={(v) => dispatch(updatePreference({ key: 'autoplayVideos', value: v }))}
              />
              <ToggleRow
                icon="wifi-outline"
                label="Download on Wi-Fi Only"
                value={preferences.downloadOnWifiOnly}
                onToggle={(v) => dispatch(updatePreference({ key: 'downloadOnWifiOnly', value: v }))}
              />
            </View>

            {/* About */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <SettingRow icon="help-circle-outline" label="Help & Support" onPress={() => Alert.alert('Support', 'support@learnapp.com')} />
              <SettingRow icon="document-text-outline" label="Terms of Service" onPress={() => {}} />
              <SettingRow icon="shield-outline" label="Privacy Policy" onPress={() => {}} />
            </View>

            {/* Logout */}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>

            <Text style={styles.version}>LearnApp v1.0.0</Text>
          </ScrollView>

          <OfflineBanner isOnline={isOnline} onRetry={recheck} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

function SettingRow({
  icon, label, onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.settingLeft}>
        <View style={[styles.settingIcon, { backgroundColor: COLORS.surfaceLight }]}>
          <Ionicons name={icon} size={18} color={COLORS.textSecondary} />
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
    </TouchableOpacity>
  );
}

function ToggleRow({
  icon, label, value, onToggle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <View style={[styles.settingIcon, { backgroundColor: COLORS.primary + '20' }]}>
          <Ionicons name={icon} size={18} color={COLORS.primary} />
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.border, true: COLORS.primary + '55' }}
        thumbColor={value ? COLORS.primary : COLORS.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  banner: { paddingTop: 8, paddingBottom: 24, paddingHorizontal: 16 },
  avatarSection: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 84, height: 84, borderRadius: 24, borderWidth: 3, borderColor: COLORS.primary },
  avatarPlaceholder: {
    width: 84, height: 84, borderRadius: 24,
    backgroundColor: 'rgba(108,99,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: COLORS.primary,
  },
  editBadge: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: COLORS.primary, width: 24, height: 24,
    borderRadius: 8, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: COLORS.background,
  },
  userInfo: { flex: 1, gap: 4 },
  userName: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  userEmail: { color: COLORS.textSecondary, fontSize: 13 },
  memberBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,215,0,0.1)', alignSelf: 'flex-start',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
    borderWidth: 1, borderColor: 'rgba(255,215,0,0.25)',
  },
  memberText: { color: '#FFD700', fontSize: 11, fontWeight: '700' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 24 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: {
    color: COLORS.textMuted, fontSize: 12, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10,
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  settingLabel: { color: COLORS.text, fontSize: 15, fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    marginHorizontal: 16, padding: 16,
    backgroundColor: 'rgba(244,67,54,0.1)', borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(244,67,54,0.25)', marginBottom: 12,
  },
  logoutText: { color: COLORS.error, fontSize: 16, fontWeight: '700' },
  version: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center', marginBottom: 32 },
});
