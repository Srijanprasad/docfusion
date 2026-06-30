import { createReducer, on } from '@ngrx/store';
import { Bookmark } from '../../models/reading.model';
import * as BookmarkActions from './bookmark.actions';

export interface BookmarkState {
  bookmarks: Bookmark[];
  selectedBookmarkId: string | null;
  loading: boolean;
  error: string | null;
}

export const initialState: BookmarkState = {
  bookmarks: [],
  selectedBookmarkId: null,
  loading: false,
  error: null
};

export const bookmarkReducer = createReducer(
  initialState,

  on(BookmarkActions.loadBookmarks, (state) => ({
    ...state, loading: true, error: null
  })),
  on(BookmarkActions.loadBookmarksSuccess, (state, { bookmarks }) => ({
    ...state, bookmarks, loading: false, error: null
  })),
  on(BookmarkActions.loadBookmarksFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(BookmarkActions.createBookmark, (state) => ({
    ...state, loading: true, error: null
  })),
  on(BookmarkActions.createBookmarkSuccess, (state, { bookmark }) => ({
    ...state,
    bookmarks: [...state.bookmarks, bookmark],
    loading: false,
    error: null
  })),
  on(BookmarkActions.createBookmarkFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(BookmarkActions.updateBookmark, (state) => ({
    ...state, loading: true, error: null
  })),
  on(BookmarkActions.updateBookmarkSuccess, (state, { bookmark }) => ({
    ...state,
    bookmarks: state.bookmarks.map(b => b.id === bookmark.id ? bookmark : b),
    loading: false,
    error: null
  })),
  on(BookmarkActions.updateBookmarkFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(BookmarkActions.deleteBookmark, (state) => ({
    ...state, loading: true, error: null
  })),
  on(BookmarkActions.deleteBookmarkSuccess, (state, { bookmarkId }) => ({
    ...state,
    bookmarks: state.bookmarks.filter(b => b.id !== bookmarkId),
    selectedBookmarkId: state.selectedBookmarkId === bookmarkId
      ? null : state.selectedBookmarkId,
    loading: false,
    error: null
  })),
  on(BookmarkActions.deleteBookmarkFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(BookmarkActions.setSelectedBookmark, (state, { bookmarkId }) => ({
    ...state, selectedBookmarkId: bookmarkId
  })),

  on(BookmarkActions.clearBookmarkError, (state) => ({
    ...state, error: null
  })),

  on(BookmarkActions.clearBookmarks, () => initialState)
);
