// app/(tabs)/home.tsx
import React, { useEffect, useCallback, useState, useMemo, memo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ListRenderItemInfo,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { fetchCourses, setSearchQuery, setSelectedCourse } from '@/store/slices/coursesSlice';
import { CourseCard } from '@/components/course/CourseCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { Course } from '@/types';
import { COLORS } from '@/constants';

const CATEGORIES = [
  'All', 'Enrolled', 'Computer Science', 'Web Development', 'Data Science',
  'Mobile Development', 'Machine Learning', 'Marketing', 'Design',
  'Cloud Computing', 'Cybersecurity', 'Blockchain', 'Business',
  'DevOps', 'Game Development', 'Artificial Intelligence', 'Database',
  'Programming', 'Finance', 'Photography', 'Video Production',
  'Music', 'Writing', 'Personal Development',
];

// ─── Memoized category chip ────────────────────────────────────────────────
const CategoryChip = memo(({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    style={[styles.categoryChip, isActive && styles.activeCategoryChip]}
    onPress={onPress}
    activeOpacity={0.75}
  >
    <Text style={[styles.categoryChipText, isActive && styles.activeCategoryChipText]}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </Text>
  </TouchableOpacity>
));

// ─── Memoized course row — prevents re-render unless course/enrolled changes ─
const CourseRow = memo(
  ({ course, onPress, enrolled }: { course: Course; onPress: (c: Course) => void; enrolled: boolean }) => (
    <CourseCard course={course} onPress={onPress} enrolled={enrolled} />
  ),
  (prev, next) =>
    prev.course.id === next.course.id &&
    prev.enrolled === next.enrolled
);

// ─── Stable renderItem factory ─────────────────────────────────────────────
function useRenderItem(
  onPress: (c: Course) => void,
  enrolledIds: string[]
) {
  return useCallback(
    ({ item }: ListRenderItemInfo<Course>) => (
      <CourseRow
        course={item}
        onPress={onPress}
        enrolled={enrolledIds.includes(item.id)}
      />
    ),
    [onPress, enrolledIds]
  );
}

// ─── Key extractor — stable reference ─────────────────────────────────────
const keyExtractor = (item: Course) => item.id;

// ─── Main Screen ──────────────────────────────────────────────────────────
export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams();
  const { filteredCourses, isLoading, isRefreshing, error, searchQuery } =
    useAppSelector((s) => s.courses);
  const enrolledIds = useAppSelector((s) => s.courses.enrolledIds);
  const user = useAppSelector((s) => s.auth.user);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const { isOnline, recheck } = useNetworkStatus();

  useEffect(() => {
    dispatch(fetchCourses());
  }, []);

  // Handle filter parameter from navigation
  useEffect(() => {
    if (params.filter && typeof params.filter === 'string') {
      setSelectedCategory(params.filter);
    }
  }, [params.filter]);

  // ── Pull-to-refresh — no UI jank via local state gate ──
  const handleRefresh = useCallback(async () => {
    setIsManualRefreshing(true);
    await dispatch(fetchCourses());
    setIsManualRefreshing(false);
  }, [dispatch]);

  const handleSearch = useCallback(
    (text: string) => dispatch(setSearchQuery(text)),
    [dispatch]
  );

  const handleCoursePress = useCallback(
    (course: Course) => {
      dispatch(setSelectedCourse(course));
      router.push(`/course/${course.id}`);
    },
    [dispatch]
  );

  const handleRetry = useCallback(() => {
    recheck();
    dispatch(fetchCourses());
  }, [dispatch, recheck]);

  // ── Category filter — memoized so it doesn't recalculate on every render ──
  const displayedCourses = useMemo(
    () => {
      if (selectedCategory === 'All') {
        return filteredCourses;
      } else if (selectedCategory === 'Enrolled') {
        return filteredCourses.filter((c) => enrolledIds.includes(c.id));
      } else {
        return filteredCourses.filter((c) => c.category === selectedCategory);
      }
    },
    [filteredCourses, selectedCategory, enrolledIds]
  );

  const renderItem = useRenderItem(handleCoursePress, enrolledIds);

  // ── Category press handlers — stable per item ──
  const categoryPressHandlers = useMemo(
    () =>
      Object.fromEntries(
        CATEGORIES.map((cat) => [cat, () => setSelectedCategory(cat)])
      ),
    []
  );

  if (isLoading && !filteredCourses.length) {
    return <LoadingSpinner fullScreen message="Loading courses..." />;
  }

  const ListHeader = (
    <View>
      {/* Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {user?.name?.split(' ')[0] ?? 'Learner'} 👋
          </Text>
          <Text style={styles.subtitle}>What will you learn today?</Text>
        </View>
        <View style={styles.notifBtn}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <SearchBar
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder="Search courses, instructors..."
        />
      </View>

      {/* Category pills */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.categoriesList}
        renderItem={({ item }) => (
          <CategoryChip
            label={item}
            isActive={selectedCategory === item}
            onPress={categoryPressHandlers[item]}
          />
        )}
      />

      {/* Error state */}
      {error && !isLoading && (
        <ErrorMessage message={error} onRetry={handleRetry} />
      )}

      {/* Results count */}
      {!error && (
        <Text style={styles.sectionTitle}>
          {displayedCourses.length} Course
          {displayedCourses.length !== 1 ? 's' : ''} Found
        </Text>
      )}
    </View>
  );

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={{ flex: 1 }}>
          <FlatList
            data={displayedCourses}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            ListHeaderComponent={ListHeader}
            ListEmptyComponent={
              !isLoading && !error ? (
                <View style={styles.empty}>
                  <Ionicons name="search-outline" size={48} color={COLORS.textMuted} />
                  <Text style={styles.emptyText}>No courses found</Text>
                  <Text style={styles.emptySubText}>Try a different search or category</Text>
                </View>
              ) : null
            }
            refreshControl={
              <RefreshControl
                refreshing={isManualRefreshing}
                onRefresh={handleRefresh}
                tintColor={COLORS.primary}
                colors={[COLORS.primary]}
                progressBackgroundColor={COLORS.surface}
              />
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            // ── FlatList performance optimizations ──
            removeClippedSubviews={true}
            maxToRenderPerBatch={8}
            updateCellsBatchingPeriod={30}
            windowSize={10}
            initialNumToRender={6}
            getItemLayout={(_data, index) => ({
              length: 300,
              offset: 300 * index,
              index,
            })}
          />

          {/* Offline banner — animated slide-in/out */}
          <OfflineBanner isOnline={isOnline} onRetry={handleRetry} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  greeting: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 2 },
  notifBtn: {
    width: 42,
    height: 42,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchWrap: { paddingHorizontal: 16, marginBottom: 14 },
  categoriesList: { paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeCategoryChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryChipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  activeCategoryChipText: { color: '#fff' },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listContent: { paddingBottom: 24 },
  empty: { alignItems: 'center', padding: 40, gap: 8 },
  emptyText: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
  emptySubText: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center' },
});
