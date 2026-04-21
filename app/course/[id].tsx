// app/course/[id].tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { enrollCourse } from '@/store/slices/coursesSlice';
import { useBookmark } from '@/hooks/useBookmark';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { COLORS } from '@/constants';

const { width } = Dimensions.get('window');

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const course = useAppSelector((s) => s.courses.selectedCourse);
  const enrolledIds = useAppSelector((s) => s.courses.enrolledIds);
  const { handleToggleBookmark, isBookmarked } = useBookmark();
  const [enrolling, setEnrolling] = useState(false);

  if (!course) {
    return (
      <View style={styles.notFound}>
        <Ionicons name="alert-circle-outline" size={48} color={COLORS.error} />
        <Text style={styles.notFoundText}>Course not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: COLORS.primary }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isEnrolled = enrolledIds.includes(course.id);
  const bookmarked = isBookmarked(course.id);

  const handleEnroll = async () => {
    if (isEnrolled) {
      Alert.alert('Already Enrolled', 'You are already enrolled in this course.');
      return;
    }
    setEnrolling(true);
    await new Promise((resolve) => setTimeout(resolve, 800)); // simulate API call
    dispatch(enrollCourse(course.id));
    setEnrolling(false);
    Alert.alert(
      '🎉 Enrolled!',
      `You've successfully enrolled in "${course.title}". Start learning now!`,
      [
        {
          text: 'View Content',
          onPress: () =>
            router.push({
              pathname: '/course/webview',
              params: { courseId: course.id, title: course.title },
            }),
        },
        { text: 'OK' },
      ]
    );
  };

  const handleOpenWebView = () => {
    router.push({
      pathname: '/course/webview',
      params: { courseId: course.id, title: course.title },
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: course.thumbnail }}
            style={styles.hero}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(15,15,26,0.3)', 'rgba(15,15,26,0.95)']}
            style={StyleSheet.absoluteFillObject}
          />
          {/* Back Button */}
          <SafeAreaView style={styles.navBar} edges={['top']}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bookmarkBtn}
              onPress={() => handleToggleBookmark(course.id)}
            >
              <Ionicons
                name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={bookmarked ? COLORS.primary : '#fff'}
              />
            </TouchableOpacity>
          </SafeAreaView>

          {/* Category */}
          <View style={styles.heroBadge}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{course.category}</Text>
            </View>
            {isEnrolled && (
              <View style={styles.enrolledBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#fff" />
                <Text style={styles.enrolledBadgeText}>Enrolled</Text>
              </View>
            )}
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>{course.title}</Text>

          {/* Rating row */}
          <View style={styles.metaRow}>
            {course.rating && (
              <View style={styles.ratingPill}>
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text style={styles.ratingText}>{course.rating.toFixed(1)}</Text>
              </View>
            )}
            <View style={styles.metaPill}>
              <Ionicons name="people-outline" size={14} color={COLORS.accent} />
              <Text style={styles.metaText}>
                {Math.floor(Math.random() * 5000 + 500)} students
              </Text>
            </View>
            <View style={styles.metaPill}>
              <Ionicons name="time-outline" size={14} color={COLORS.secondary} />
              <Text style={styles.metaText}>
                {Math.floor(Math.random() * 30 + 5)}h total
              </Text>
            </View>
          </View>

          {/* Instructor */}
          <View style={styles.instructorCard}>
            <Image
              source={{ uri: course.instructor.picture }}
              style={styles.instructorImg}
            />
            <View style={styles.instructorInfo}>
              <Text style={styles.instructorRole}>Instructor</Text>
              <Text style={styles.instructorName}>{course.instructor.name}</Text>
              <Text style={styles.instructorEmail}>{course.instructor.email}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>About this course</Text>
            <Text style={styles.description}>{course.description}</Text>
          </View>

          {/* What you'll learn */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>What you'll learn</Text>
            {[
              'Real-world projects & hands-on exercises',
              'Industry best practices & patterns',
              'Certificate upon completion',
              'Lifetime access to course materials',
              'Community support & Q&A',
            ].map((item, index) => (
              <View key={index} style={styles.learnItem}>
                <View style={styles.checkCircle}>
                  <Ionicons name="checkmark" size={12} color="#fff" />
                </View>
                <Text style={styles.learnText}>{item}</Text>
              </View>
            ))}
          </View>

          {/* View Content Button */}
          {isEnrolled && (
            <PrimaryButton
              title="View Course Content"
              onPress={handleOpenWebView}
              variant="outline"
              style={styles.viewBtn}
            />
          )}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <View style={styles.priceSection}>
          <Text style={styles.priceLabel}>Price</Text>
          <Text style={styles.price}>${course.price.toFixed(2)}</Text>
        </View>
        <PrimaryButton
          title={isEnrolled ? '✓ Enrolled' : 'Enroll Now'}
          onPress={handleEnroll}
          isLoading={enrolling}
          disabled={isEnrolled}
          style={styles.enrollBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  heroContainer: { width, height: 300, position: 'relative' },
  hero: { width: '100%', height: '100%' },
  navBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookmarkBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroBadge: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: 'rgba(108,99,255,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  categoryText: { color: '#fff', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  enrolledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(76,175,80,0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  enrolledBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  content: { padding: 20, gap: 20, paddingBottom: 120 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '800', lineHeight: 30 },
  metaRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,215,0,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.2)',
  },
  ratingText: { color: '#FFD700', fontSize: 13, fontWeight: '700' },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metaText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '500' },
  instructorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  instructorImg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  instructorInfo: { flex: 1, gap: 2 },
  instructorRole: { color: COLORS.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  instructorName: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  instructorEmail: { color: COLORS.textSecondary, fontSize: 12 },
  sectionBlock: { gap: 12 },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '700' },
  description: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22 },
  learnItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  learnText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21, flex: 1 },
  viewBtn: { marginTop: 4 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  priceSection: { gap: 2 },
  priceLabel: { color: COLORS.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  price: { color: COLORS.primary, fontSize: 24, fontWeight: '900' },
  enrollBtn: { flex: 1 },
  notFound: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', gap: 12 },
  notFoundText: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
});
