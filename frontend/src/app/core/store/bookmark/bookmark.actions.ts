import { createAction, props } from '@ngrx/store';
import { Bookmark } from '../../models/reading.model';

export const loadBookmarks = createAction(
  '[Bookmark] Load Bookmarks',
  props<{ documentId: string }>()
);
export const loadBookmarksSuccess = createAction(
  '[Bookmark] Load Bookmarks Success',
  props<{ bookmarks: Bookmark[] }>()
);
export const loadBookmarksFailure = createAction(
  '[Bookmark] Load Bookmarks Failure',
  props<{ error: string }>()
);

export const createBookmark = createAction(
  '[Bookmark] Create Bookmark',
  props<{ bookmark: Partial<Bookmark> }>()
);
export const createBookmarkSuccess = createAction(
  '[Bookmark] Create Bookmark Success',
  props<{ bookmark: Bookmark }>()
);
export const createBookmarkFailure = createAction(
  '[Bookmark] Create Bookmark Failure',
  props<{ error: string }>()
);

export const updateBookmark = createAction(
  '[Bookmark] Update Bookmark',
  props<{ bookmark: Bookmark }>()
);
export const updateBookmarkSuccess = createAction(
  '[Bookmark] Update Bookmark Success',
  props<{ bookmark: Bookmark }>()
);
export const updateBookmarkFailure = createAction(
  '[Bookmark] Update Bookmark Failure',
  props<{ error: string }>()
);

export const deleteBookmark = createAction(
  '[Bookmark] Delete Bookmark',
  props<{ bookmarkId: string }>()
);
export const deleteBookmarkSuccess = createAction(
  '[Bookmark] Delete Bookmark Success',
  props<{ bookmarkId: string }>()
);
export const deleteBookmarkFailure = createAction(
  '[Bookmark] Delete Bookmark Failure',
  props<{ error: string }>()
);

export const setSelectedBookmark = createAction(
  '[Bookmark] Set Selected Bookmark',
  props<{ bookmarkId: string | null }>()
);

export const clearBookmarks = createAction('[Bookmark] Clear Bookmarks');

export const clearBookmarkError = createAction('[Bookmark] Clear Error');
