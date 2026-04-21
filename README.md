# LearnApp — React Native Expo App

A full-featured e-learning mobile application built with React Native, Expo Router, Redux Toolkit, TypeScript, and WebView integration.

## 📁 Project Structure

```
LearnApp/
├── app/
│   ├── _layout.tsx              # Root layout with Redux Provider
│   ├── index.tsx                # Splash + auto-login redirect
│   ├── auth/
│   │   ├── _layout.tsx
│   │   ├── login.tsx            # Login screen
│   │   └── register.tsx         # Register screen
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab navigator
│   │   ├── home.tsx             # Course catalog (Explore)
│   │   ├── bookmarks.tsx        # Saved courses
│   │   └── profile.tsx          # User profile + stats
│   └── course/
│       ├── [id].tsx             # Course detail screen
│       └── webview.tsx          # Embedded WebView content viewer
├── components/
│   ├── ui/
│   │   ├── LoadingSpinner.tsx
│   │   ├── ErrorMessage.tsx
│   │   ├── StyledInput.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── SearchBar.tsx
│   │   └── StatCard.tsx
│   └── course/
│       └── CourseCard.tsx
├── store/
│   ├── index.ts                 # Redux store
│   └── slices/
│       ├── authSlice.ts         # Auth state + thunks
│       ├── coursesSlice.ts      # Courses state + thunks
│       └── notificationsSlice.ts
├── services/
│   ├── api.ts                   # API service layer
│   ├── storage.ts               # AsyncStorage / MMKV wrapper
│   ├── secureStorage.ts         # Expo SecureStore for tokens
│   └── notifications.ts        # Expo Notifications service
├── hooks/
│   ├── useAppDispatch.ts        # Typed Redux hooks
│   └── useBookmark.ts           # Bookmark toggle with notification
├── types/index.ts               # TypeScript interfaces
└── constants/index.ts           # API URLs, colors, keys
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator / Android Emulator / Expo Go app

### Installation

```bash
cd LearnApp
npm install
npx expo start
```

Scan the QR code with **Expo Go** app, or press:
- `i` for iOS Simulator
- `a` for Android Emulator

### Demo Login Credentials
The app uses this for authentication:
- **Username:** `emilys`
- **Password:** `emilyspass`

## ✅ Features Implemented

### Part 1: Authentication & User Management
- [x] Login / Register with `/api/v1/users` (DummyJSON)
- [x] Auth tokens stored in **Expo SecureStore**
- [x] Auto-login on app restart if token exists
- [x] Logout with token cleanup
- [x] Basic token refresh handling
- [x] Profile screen with avatar, stats, settings

### Part 2: Course Catalog
- [x] Uses dummy student course data (30 courses across various categories)
- [x] Uses dummy instructor data (10 instructors)
- [x] Scrollable course list with thumbnail, instructor, title, description, bookmark icon
- [x] Pull-to-refresh
- [x] Search to filter courses by title, category, instructor
- [x] Category filter chips (Computer Science, Web Development, Data Science, etc.)
- [x] Course Detail screen with complete info
- [x] Enroll button with visual feedback
- [x] Bookmark toggle with **AsyncStorage / MMKV** persistence

### Part 3: WebView Integration
- [x] WebView screen renders course HTML content
- [x] Local HTML template with course details
- [x] Native→WebView communication via injected JavaScript headers
- [x] WebView→Native messaging via `postMessage`
- [x] Navigation controls (back, reload, close)

### Part 4: Native Features
- [x] Request notification permissions on app launch
- [x] Notification when bookmarking 5+ courses
- [x] Daily reminder notification (24-hour trigger)

### Part 5: State Management
- [x] Redux Toolkit for all global state
- [x] Async thunks with proper loading/error states
- [x] AsyncStorage for bookmarks and enrolled courses
- [x] Expo SecureStore for auth tokens
- [x] MMKV-compatible storage interface (swap-ready)

## 🔄 Switching to MMKV (Native Build)

The storage service (`services/storage.ts`) is MMKV-compatible. For a native build:

```bash
npx expo prebuild
```

Then update `services/storage.ts`:
```typescript
import { MMKV } from 'react-native-mmkv';
export const storage = new MMKV();
// Use: storage.set(key, value), storage.getString(key), storage.delete(key)
```

## 🛠 Tech Stack

| Technology | Usage |
|---|---|
| React Native | Mobile framework |
| Expo SDK 51 | Development platform |
| Expo Router v3 | File-based navigation |
| Redux Toolkit | State management |
| TypeScript | Type safety |
| Expo SecureStore | Secure token storage |
| AsyncStorage | Local persistence (MMKV-ready) |
| react-native-webview | Embedded browser |
| expo-notifications | Push notifications |
| expo-linear-gradient | UI gradients |
| DummyJSON API | Auth + course data |
| randomuser.me | Instructor data |
