// types/index.ts

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  token: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export interface Instructor {
  id: string;
  name: string;
  email: string;
  picture: string;
  username: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: Instructor;
  price: number;
  category: string;
  rating?: number;
  enrolled?: boolean;
  bookmarked?: boolean;
}

export interface CourseState {
  courses: Course[];
  filteredCourses: Course[];
  selectedCourse: Course | null;
  bookmarkedIds: string[];
  enrolledIds: string[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  searchQuery: string;
}

export interface NotificationState {
  permissionGranted: boolean;
  isLoading: boolean;
}

export interface RootState {
  auth: AuthState;
  courses: CourseState;
  notifications: NotificationState;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  name: string;
}

// Raw API types for instructors and courses (dummy data)
export interface RandomUser {
  login: { uuid: string; username: string };
  name: { first: string; last: string };
  email: string;
  picture: { large: string; medium: string; thumbnail: string };
}

export interface RandomProduct {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  price: number;
  category: string;
  rating: number;
  images: string[];
}
