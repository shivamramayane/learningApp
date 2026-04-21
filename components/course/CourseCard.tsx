// components/course/CourseCard.tsx
import React, { memo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Course } from '@/types';
import { COLORS } from '@/constants';
import { useBookmark } from '@/hooks/useBookmark';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 32;

interface Props {
  course: Course;
  onPress: (course: Course) => void;
  enrolled?: boolean;
}

export const CourseCard: React.FC<Props> = memo(({ course, onPress, enrolled }) => {
  const { handleToggleBookmark, isBookmarked } = useBookmark();
  const bookmarked = isBookmarked(course.id);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(course)}
      activeOpacity={0.92}
    >
      <View style={styles.thumbnailContainer}>
        <Image
          source={{ uri: course.thumbnail }}
          style={styles.thumbnail}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(15,15,26,0.85)']}
          style={styles.overlay}
        />
        <View style={styles.topRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{course.category}</Text>
          </View>
          <TouchableOpacity
            style={styles.bookmarkBtn}
            onPress={() => handleToggleBookmark(course.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={bookmarked ? COLORS.primary : '#fff'}
            />
          </TouchableOpacity>
        </View>

        {enrolled && (
          <View style={styles.enrolledBadge}>
            <Ionicons name="checkmark-circle" size={12} color="#fff" />
            <Text style={styles.enrolledText}>Enrolled</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.instructorRow}>
          <Image
            source={{ uri: course.instructor.picture }}
            style={styles.instructorAvatar}
          />
          <Text style={styles.instructorName} numberOfLines={1}>
            {course.instructor.name}
          </Text>
          {course.rating && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color="#FFD700" />
              <Text style={styles.ratingText}>{course.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {course.title}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {course.description}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>${course.price.toFixed(2)}</Text>
          <View style={styles.arrowBtn}>
            <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});

CourseCard.displayName = 'CourseCard';

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  thumbnailContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  topRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: 'rgba(108,99,255,0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  bookmarkBtn: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: 6,
    borderRadius: 10,
  },
  enrolledBadge: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(76,175,80,0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  enrolledText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: 14,
    gap: 6,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  instructorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  instructorName: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  price: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(108,99,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.25)',
  },
});
