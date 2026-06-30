import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { ViewerService } from '../../../modules/reader/services/viewer.service';
import * as BookmarkActions from './bookmark.actions';

@Injectable()
export class BookmarkEffects {
  loadBookmarks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarkActions.loadBookmarks),
      switchMap(({ documentId }) =>
        this.viewerService.getBookmarks(documentId).pipe(
          map(bookmarks => BookmarkActions.loadBookmarksSuccess({ bookmarks })),
          catchError(err => of(BookmarkActions.loadBookmarksFailure({
            error: err.error?.message || 'Failed to load bookmarks'
          })))
        )
      )
    )
  );

  createBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarkActions.createBookmark),
      switchMap(({ bookmark }) =>
        this.viewerService.createBookmark(bookmark).pipe(
          map(created => BookmarkActions.createBookmarkSuccess({ bookmark: created })),
          catchError(err => of(BookmarkActions.createBookmarkFailure({
            error: err.error?.message || 'Failed to create bookmark'
          })))
        )
      )
    )
  );

  updateBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarkActions.updateBookmark),
      switchMap(({ bookmark }) =>
        this.viewerService.updateBookmark(bookmark.id, bookmark).pipe(
          map(updated => BookmarkActions.updateBookmarkSuccess({ bookmark: updated })),
          catchError(err => of(BookmarkActions.updateBookmarkFailure({
            error: err.error?.message || 'Failed to update bookmark'
          })))
        )
      )
    )
  );

  deleteBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarkActions.deleteBookmark),
      switchMap(({ bookmarkId }) =>
        this.viewerService.deleteBookmark(bookmarkId).pipe(
          map(() => BookmarkActions.deleteBookmarkSuccess({ bookmarkId })),
          catchError(err => of(BookmarkActions.deleteBookmarkFailure({
            error: err.error?.message || 'Failed to delete bookmark'
          })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private viewerService: ViewerService
  ) {}
}
