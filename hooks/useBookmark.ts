// hooks/useBookmark.ts
import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './useAppDispatch';
import { toggleBookmark } from '@/store/slices/coursesSlice';
import { triggerBookmarkMilestone } from '@/store/slices/notificationsSlice';

export function useBookmark() {
  const dispatch = useAppDispatch();
  const bookmarkedIds = useAppSelector((s) => s.courses.bookmarkedIds);
  const permissionGranted = useAppSelector((s) => s.notifications.permissionGranted);

  const handleToggleBookmark = useCallback(
    async (courseId: string) => {
      dispatch(toggleBookmark(courseId));
      const willBookmark = !bookmarkedIds.includes(courseId);
      const newCount = willBookmark ? bookmarkedIds.length + 1 : bookmarkedIds.length - 1;

      // Trigger notification when reaching 5 bookmarks
      if (willBookmark && newCount >= 5 && permissionGranted) {
        dispatch(triggerBookmarkMilestone());
      }
    },
    [dispatch, bookmarkedIds, permissionGranted]
  );

  const isBookmarked = useCallback(
    (courseId: string) => bookmarkedIds.includes(courseId),
    [bookmarkedIds]
  );

  return { handleToggleBookmark, isBookmarked, bookmarkedCount: bookmarkedIds.length };
}
