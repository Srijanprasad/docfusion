import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BookmarkState } from './bookmark.reducer';

export const selectBookmarkState = createFeatureSelector<BookmarkState>('bookmark');

export const selectAllBookmarks = createSelector(
  selectBookmarkState,
  s => s.bookmarks
);

export const selectBookmarksByDocument = (documentId: string) =>
  createSelector(selectAllBookmarks, bookmarks =>
    bookmarks.filter(b => b.documentId === documentId)
  );

export const selectBookmarksByPage = (pageNumber: number) =>
  createSelector(selectAllBookmarks, bookmarks =>
    bookmarks.filter(b => b.pageNumber === pageNumber)
  );

export const selectSelectedBookmark = createSelector(
  selectBookmarkState,
  s => s.selectedBookmarkId
    ? s.bookmarks.find(b => b.id === s.selectedBookmarkId) || null
    : null
);

export const selectBookmarkLoading = createSelector(
  selectBookmarkState,
  s => s.loading
);

export const selectBookmarkError = createSelector(
  selectBookmarkState,
  s => s.error
);

export const selectSelectedBookmarkId = createSelector(
  selectBookmarkState,
  s => s.selectedBookmarkId
);
