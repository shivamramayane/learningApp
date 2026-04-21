// store/slices/coursesSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { CourseState, Course, Instructor, RandomProduct, RandomUser } from '@/types';
import { coursesApi, instructorsApi } from '@/services/api';
import { storage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';

const initialState: CourseState = {
  courses: [],
  filteredCourses: [],
  selectedCourse: null,
  bookmarkedIds: [],
  enrolledIds: [],
  isLoading: false,
  isRefreshing: false,
  error: null,
  searchQuery: '',
};

export const fetchCourses = createAsyncThunk(
  'courses/fetchCourses',
  async (_, { rejectWithValue }) => {
    try {
      const [productsRes, instructorsRes] = await Promise.all([
        coursesApi.getProducts(30),
        instructorsApi.getInstructors(),
      ]);

      const products = productsRes.products as RandomProduct[];
      const users = (instructorsRes as { results: RandomUser[] }).results;

      const courses: Course[] = products.map((product, index) => {
        const instructor = users[index % users.length];
        return {
          id: String(product.id),
          title: product.title,
          description: product.description,
          thumbnail: product.thumbnail,
          price: product.price,
          category: product.category,
          rating: product.rating,
          instructor: {
            id: instructor.login.uuid,
            name: `${instructor.name.first} ${instructor.name.last}`,
            email: instructor.email,
            picture: instructor.picture.large,
            username: instructor.login.username,
          },
          enrolled: false,
          bookmarked: false,
        };
      });

      return courses;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch courses';
      return rejectWithValue(message);
    }
  }
);

export const searchCourses = createAsyncThunk(
  'courses/searchCourses',
  async (query: string, { rejectWithValue }) => {
    try {
      const res = await coursesApi.searchProducts(query);
      return (res.products as RandomProduct[]).map((p) => p.id);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Search failed';
      return rejectWithValue(message);
    }
  }
);

export const loadBookmarks = createAsyncThunk('courses/loadBookmarks', async () => {
  const saved = await storage.getObject<string[]>(STORAGE_KEYS.BOOKMARKS);
  return saved || [];
});

export const loadEnrolled = createAsyncThunk('courses/loadEnrolled', async () => {
  const saved = await storage.getObject<string[]>(STORAGE_KEYS.ENROLLED);
  return saved || [];
});

const coursesSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    setSelectedCourse(state, action: PayloadAction<Course>) {
      state.selectedCourse = action.payload;
    },
    clearSelectedCourse(state) {
      state.selectedCourse = null;
    },
    toggleBookmark(state, action: PayloadAction<string>) {
      const id = action.payload;
      const index = state.bookmarkedIds.indexOf(id);
      if (index >= 0) {
        state.bookmarkedIds.splice(index, 1);
      } else {
        state.bookmarkedIds.push(id);
      }
      // Persist
      storage.setObject(STORAGE_KEYS.BOOKMARKS, state.bookmarkedIds);
    },
    enrollCourse(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (!state.enrolledIds.includes(id)) {
        state.enrolledIds.push(id);
        storage.setObject(STORAGE_KEYS.ENROLLED, state.enrolledIds);
      }
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
      const q = action.payload.toLowerCase();
      if (!q) {
        state.filteredCourses = state.courses;
      } else {
        state.filteredCourses = state.courses.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            c.instructor.name.toLowerCase().includes(q)
        );
      }
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch courses
    builder
      .addCase(fetchCourses.pending, (state, action) => {
        if (action.meta.arg === undefined) {
          state.isLoading = true;
        }
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.courses = action.payload;
        state.filteredCourses = action.payload;
        state.error = null;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.error = action.payload as string;
      });

    // Load bookmarks
    builder.addCase(loadBookmarks.fulfilled, (state, action) => {
      state.bookmarkedIds = action.payload;
    });

    // Load enrolled
    builder.addCase(loadEnrolled.fulfilled, (state, action) => {
      state.enrolledIds = action.payload;
    });
  },
});

export const {
  setSelectedCourse,
  clearSelectedCourse,
  toggleBookmark,
  enrollCourse,
  setSearchQuery,
  clearError,
} = coursesSlice.actions;

export default coursesSlice.reducer;
