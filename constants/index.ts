// constants/index.ts

export const API_BASE_URL = 'https://dummyjson.com';

export const ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/users/add`,
  REFRESH_TOKEN: `${API_BASE_URL}/auth/refresh`,
  USERS: `${API_BASE_URL}/users`,
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  BOOKMARKS: 'bookmarks',
  ENROLLED: 'enrolled_courses',
  THEME: 'user_preferences',       // stores full UserPreferences object
};

export const COLORS = {
  primary: '#6C63FF',
  primaryDark: '#5A52E0',
  secondary: '#FF6584',
  accent: '#43CBFF',
  background: '#0F0F1A',
  surface: '#1A1A2E',
  surfaceLight: '#252540',
  text: '#FFFFFF',
  textSecondary: '#A0A0C0',
  textMuted: '#606080',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  border: '#2A2A45',
  card: '#16213E',
};

export const NOTIFICATION_IDS = {
  BOOKMARK_MILESTONE: 'bookmark-milestone',
  DAILY_REMINDER: 'daily-reminder',
};
