import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, from, of } from 'rxjs';
import { map, switchMap, catchError, tap, mergeMap } from 'rxjs/operators';
import { ReadingSessionService } from '../../services/reading-session.service';
import { ViewerService } from '../../../modules/reader/services/viewer.service';
import * as ViewerActions from './reader.actions';

@Injectable()
export class ReaderEffects {
  openDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.openDocument),
      switchMap(({ filePath, password }) =>
        this.viewerService.openDocument(filePath, password).pipe(
          map((res: any) => ViewerActions.openDocumentSuccess({
            documentId: filePath,
            pageCount: res.pageCount,
            metadata: res.metadata
          })),
          catchError(err => of(ViewerActions.openDocumentFailure({
            error: err.error?.message || 'Failed to open document'
          })))
        )
      )
    )
  );

  navigateToPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateToPage),
          switchMap(({ documentId: _docId, page }) =>
        this.viewerService.navigate(_docId || '', page).pipe(
          map(() => ViewerActions.setCurrentPage({ page })),
          catchError(() => of(ViewerActions.setCurrentPage({ page })))
        )
      )
    )
  );

  navigateBack$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateBack),
      switchMap(({ documentId }) =>
        this.viewerService.goBack(documentId || '').pipe(
          map((res: any) => ViewerActions.setCurrentPage({ page: res.page })),
          catchError(() => of({ type: '[Viewer] Navigate Back Failure' }))
        )
      )
    )
  );

  navigateForward$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateForward),
      switchMap(({ documentId }) =>
        this.viewerService.goForward(documentId || '').pipe(
          map((res: any) => ViewerActions.setCurrentPage({ page: res.page })),
          catchError(() => of({ type: '[Viewer] Navigate Forward Failure' }))
        )
      )
    )
  );

  loadImage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadPageImage),
      switchMap(({ filePath, pageNumber, scale }) =>
        this.viewerService.renderPage(filePath, pageNumber, scale).pipe(
          map((blob: Blob) => {
            const url = URL.createObjectURL(blob);
            return ViewerActions.loadPageImageSuccess({ pageNumber, imageUrl: url });
          }),
          catchError((err: any) => of(ViewerActions.loadPageImageFailure({
            pageNumber, error: err.message
          })))
        )
      )
    )
  );

  loadThumbnails$ = createEffect((): any =>
    this.actions$.pipe(
      ofType(ViewerActions.loadThumbnails),
      switchMap(({ filePath, pageCount }: any) => {
        const requests = Array.from({ length: pageCount }, (_, i) => i + 1).map(page =>
          this.viewerService.getThumbnail(filePath, page).pipe(
            map((blob: Blob) => ViewerActions.loadThumbnailSuccess({
              pageNumber: page,
              thumbnailUrl: URL.createObjectURL(blob)
            })),
            catchError(() => of(ViewerActions.loadThumbnailFailure({
              pageNumber: page, error: 'Failed'
            })))
          )
        );
        return forkJoin(requests);
      }),
      mergeMap((results: any) => from(results))
    )
  );

  rotateClockwise$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.rotateClockwise),
      map(() => ViewerActions.setRotation({
        rotation: 90
      }))
    )
  );

  loadSmartResumeData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadSmartResumeData),
      switchMap(({ documentId }) =>
        this.readingSessionService.getSmartResumeData(documentId).pipe(
          map(resumeData => ViewerActions.loadSmartResumeDataSuccess({ resumeData })),
          catchError(error => of(ViewerActions.loadSmartResumeDataFailure({
            error: error.error?.message || 'Failed to load resume data'
          })))
        )
      )
    )
  );

  startSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.startReadingSession),
      switchMap(({ documentId, pageStart }) =>
        this.readingSessionService.startSession(documentId, pageStart).pipe(
          map(session => ViewerActions.startReadingSessionSuccess({ session })),
          catchError(error => of(ViewerActions.startReadingSessionFailure({
            error: error.error?.message || 'Failed to start session'
          })))
        )
      )
    )
  );

  endSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.endReadingSession),
      switchMap(({ sessionId, sessionData }) =>
        this.readingSessionService.endSession(sessionId, sessionData).pipe(
          map(() => ({ type: '[Viewer] End Session Success' })),
          catchError(() => of({ type: '[Viewer] End Session Failure' }))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private readingSessionService: ReadingSessionService,
    private viewerService: ViewerService
  ) {}
}

const initialState = {
  zoom: 1,
  rotation: 0,
  currentPage: 1,
  totalPages: 0,
  sidebarOpen: true,
  documentId: null,
  filePath: null,
  viewMode: 'single' as const,
  theme: 'light',
  readingMode: 'scroll',
  sidebarTab: 'thumbnails',
  sidebarWidth: 280,
  fullscreen: false,
  session: null,
  smartResumeData: null,
  showResumeDialog: false,
  pageImages: {},
  thumbnails: {},
  loadingPages: new Set<number>(),
  loading: false,
  error: null
};
