// app/(tabs)/bookmarks.tsx
import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { setSelectedCourse } from '@/store/slices/coursesSlice';
import { CourseCard } from '@/components/course/CourseCard';
import { Course } from '@/types';
import { COLORS } from '@/constants';

export default function BookmarksScreen() {
  const dispatch = useAppDispatch();
  const { courses, bookmarkedIds, enrolledIds } = useAppSelector((s) => s.courses);
  const bookmarkedCourses = courses.filter((c) => bookmarkedIds.includes(c.id));

  const handleCoursePress = useCallback(
    (course: Course) => {
      dispatch(setSelectedCourse(course));
      router.push(`/course/${course.id}`);
    },
    [dispatch]
  );

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Saved Courses</Text>
          <Text style={styles.count}>
            {bookmarkedCourses.length} course{bookmarkedCourses.length !== 1 ? 's' : ''}
          </Text>
        </View>

        <FlatList
          data={bookmarkedCourses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CourseCard
              course={item}
              onPress={handleCoursePress}
              enrolled={enrolledIds.includes(item.id)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="bookmark-outline" size={44} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>No saved courses yet</Text>
              <Text style={styles.emptySubText}>
                Tap the bookmark icon on any course to save it here for later
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '800',
  },
  count: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 24,
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
    gap: 14,
  },
  emptyIconWrap: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: 'rgba(108,99,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(108,99,255,0.25)',
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
});
