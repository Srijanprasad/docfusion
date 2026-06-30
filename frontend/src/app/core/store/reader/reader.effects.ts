import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, from, Observable, of } from 'rxjs';
import { map, switchMap, catchError, mergeMap, debounceTime, filter, tap, concatMap } from 'rxjs/operators';
import { ReadingSessionService } from '../../services/reading-session.service';
import { AnnotationService } from '../../services/annotation.service';
import { BookmarkService } from '../../services/bookmark.service';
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
            filePath,
            totalPages: res.pageCount || res.totalPages || 0,
            metadata: res.metadata || {}
          })),
          catchError(err => of(ViewerActions.openDocumentFailure({
            error: err.error?.message || err.message || 'Failed to open document'
          })))
        )
      )
    )
  );

  closeDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.closeDocument),
      switchMap(() => {
        return this.viewerService.closeDocument('').pipe(
          map(() => ({ type: '[Viewer] Close Document Success' })),
          catchError(() => of({ type: '[Viewer] Close Document Success' }))
        );
      })
    )
  );

  saveDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.saveDocument),
      switchMap(({ outputPath }) =>
        this.viewerService.saveDocument('', outputPath).pipe(
          map(() => ViewerActions.saveDocumentSuccess()),
          catchError(err => of(ViewerActions.saveDocumentFailure({
            error: err.error?.message || err.message || 'Failed to save document'
          })))
        )
      )
    )
  );

  setCurrentPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.setCurrentPage),
      filter(({ page }) => page > 0),
      map(({ page }) => ViewerActions.renderPage({
        filePath: '',
        pageNumber: page,
        scale: 1
      }))
    )
  );

  goToPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.goToPage),
      switchMap(({ page }) => of(ViewerActions.setCurrentPage({ page })))
    )
  );

  navigateBack$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateBack),
      switchMap(() =>
        this.viewerService.goBack('').pipe(
          map((res: any) => ViewerActions.setCurrentPage({ page: res.page || res.pageNumber })),
          catchError(() => of({ type: '[Viewer] Navigate Back Failure' }))
        )
      )
    )
  );

  navigateForward$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateForward),
      switchMap(() =>
        this.viewerService.goForward('').pipe(
          map((res: any) => ViewerActions.setCurrentPage({ page: res.page || res.pageNumber })),
          catchError(() => of({ type: '[Viewer] Navigate Forward Failure' }))
        )
      )
    )
  );

  navigateToBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateToBookmark),
      map(({ bookmark }) => ViewerActions.setCurrentPage({ page: bookmark.pageNumber }))
    )
  );

  navigateToAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateToAnnotation),
      map(({ annotation }) => ViewerActions.setCurrentPage({ page: annotation.pageNumber }))
    )
  );

  navigateToSearchResult$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.navigateToSearchResult),
      map(({ match }) => ViewerActions.setCurrentPage({ page: match.pageNumber }))
    )
  );

  private blobToDataUrl(blob: Blob): Observable<string> {
    return new Observable<string>(subscriber => {
      const reader = new FileReader();
      reader.onloadend = () => {
        subscriber.next(reader.result as string);
        subscriber.complete();
      };
      reader.onerror = () => subscriber.error('Failed to convert blob');
      reader.readAsDataURL(blob);
    });
  }

  renderPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.renderPage),
      switchMap(({ filePath, pageNumber, scale }) =>
        this.viewerService.renderPage(filePath, pageNumber, scale).pipe(
          switchMap((blob: Blob) => this.blobToDataUrl(blob)),
          map(imageData => ViewerActions.renderPageSuccess({ pageNumber, imageData })),
          catchError((err: any) => of(ViewerActions.renderPageFailure({
            pageNumber, error: err.message || 'Failed to render page'
          })))
        )
      )
    )
  );

  loadThumbnails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadThumbnails),
      switchMap(({ filePath, pageCount }) => {
        const requests = Array.from({ length: pageCount }, (_, i) => i + 1).map(page =>
          this.viewerService.getThumbnail(filePath, page).pipe(
            switchMap((blob: Blob) => this.blobToDataUrl(blob)),
            map(imageData => ViewerActions.loadThumbnailSuccess({ pageNumber: page, imageData }) as any),
            catchError(() => of(ViewerActions.loadThumbnailFailure({
              pageNumber: page, error: 'Failed to load thumbnail'
            }) as any))
          )
        );
        return forkJoin(requests).pipe(
          mergeMap(results => from(results))
        );
      })
    )
  );

  loadPageDimensions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadPageDimensions),
      switchMap(({ filePath, pageNumber }) =>
        this.viewerService.getPageDimensions(filePath, pageNumber).pipe(
          map(({ width, height }) => ViewerActions.loadPageDimensionsSuccess({
            pageNumber, width, height
          })),
          catchError(err => of({
            type: '[Viewer] Load Page Dimensions Failure',
            pageNumber,
            error: err.message
          }))
        )
      )
    )
  );

  searchDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.searchDocument),
      debounceTime(300),
      filter(({ query }) => query.trim().length > 0),
      switchMap(({ query, caseSensitive, wholeWord, regex }) =>
        this.viewerService.search(query, '', caseSensitive, wholeWord, regex).pipe(
          map((res: any) => ViewerActions.searchDocumentSuccess({
            results: {
              totalResults: res.totalResults || res.results?.length || 0,
              results: (res.results || res.matches || []).map((m: any, i: number) => ({
                pageNumber: m.pageNumber || m.page,
                matchIndex: i,
                context: m.context || '',
                startIndex: m.startIndex || 0,
                endIndex: m.endIndex || 0,
                bounds: m.bounds || []
              }))
            }
          })),
          catchError(err => of(ViewerActions.searchDocumentFailure({
            error: err.error?.message || err.message || 'Search failed'
          })))
        )
      )
    )
  );

  loadAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadAnnotations),
      switchMap(({ documentId }) =>
        this.viewerService.getAnnotations(documentId).pipe(
          map((annotations: any[]) => ViewerActions.loadAnnotationsSuccess({
            annotations: annotations.map(a => ({
              id: a.id,
              documentId: a.documentId || documentId,
              pageNumber: a.pageNumber || a.page,
              type: a.annotationType || a.type,
              x: a.xPosition || a.x || 0,
              y: a.yPosition || a.y || 0,
              width: a.width || 0,
              height: a.height || 0,
              color: a.color || '#ffeb3b',
              opacity: a.opacity ?? 0.5,
              lineWidth: a.lineWidth || 2,
              content: a.content || '',
              createdAt: a.createdAt || new Date().toISOString(),
              updatedAt: a.updatedAt || new Date().toISOString(),
              locked: a.locked || false
            }))
          })),
          catchError(err => of(ViewerActions.loadAnnotationsFailure({
            error: err.error?.message || err.message || 'Failed to load annotations'
          })))
        )
      )
    )
  );

  createAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.createAnnotation),
      switchMap(({ annotation }) =>
        this.viewerService.createAnnotation(annotation).pipe(
          map((res: any) => ViewerActions.createAnnotationSuccess({
            annotation: {
              id: res.id,
              documentId: res.documentId || '',
              pageNumber: res.pageNumber || annotation.pageNumber || 1,
              type: res.annotationType || res.type || annotation.type || '',
              x: res.xPosition || res.x || annotation.x || 0,
              y: res.yPosition || res.y || annotation.y || 0,
              width: res.width || annotation.width || 0,
              height: res.height || annotation.height || 0,
              color: res.color || annotation.color || '#ffeb3b',
              opacity: res.opacity ?? annotation.opacity ?? 0.5,
              lineWidth: res.lineWidth || annotation.lineWidth || 2,
              content: res.content || annotation.content || '',
              createdAt: res.createdAt || new Date().toISOString(),
              updatedAt: res.updatedAt || new Date().toISOString(),
              locked: res.locked || false
            }
          })),
          catchError(err => of(ViewerActions.createAnnotationFailure({
            error: err.error?.message || err.message || 'Failed to create annotation'
          })))
        )
      )
    )
  );

  updateAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.updateAnnotation),
      switchMap(({ id, changes }) =>
        this.viewerService.updateAnnotation(id, changes).pipe(
          map((res: any) => ViewerActions.updateAnnotationSuccess({ annotation: res })),
          catchError(err => of(ViewerActions.updateAnnotationFailure({
            error: err.error?.message || err.message || 'Failed to update annotation'
          })))
        )
      )
    )
  );

  deleteAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.deleteAnnotation),
      switchMap(({ id }) =>
        this.viewerService.deleteAnnotation(id).pipe(
          map(() => ViewerActions.deleteAnnotationSuccess({ id })),
          catchError(err => of(ViewerActions.deleteAnnotationFailure({
            error: err.error?.message || err.message || 'Failed to delete annotation'
          })))
        )
      )
    )
  );

  loadHighlights$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadHighlights),
      switchMap(({ documentId }) =>
        this.viewerService.getHighlights(documentId).pipe(
          map((highlights: any[]) => ViewerActions.loadHighlightsSuccess({
            highlights: highlights.map(h => ({
              id: h.id,
              documentId: h.documentId || documentId,
              pageNumber: h.pageNumber || h.page,
              color: h.color || '#ffeb3b',
              opacity: h.opacity ?? 0.3,
              quads: h.quads || h.bounds || [],
              content: h.content || '',
              note: h.note || '',
              createdAt: h.createdAt || new Date().toISOString(),
              updatedAt: h.updatedAt || new Date().toISOString()
            }))
          })),
          catchError(err => of(ViewerActions.loadHighlightsFailure({
            error: err.error?.message || err.message || 'Failed to load highlights'
          })))
        )
      )
    )
  );

  createHighlight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.createHighlight),
      switchMap(({ highlight }) =>
        this.viewerService.createHighlight(highlight).pipe(
          map((res: any) => ViewerActions.createHighlightSuccess({
            highlight: {
              id: res.id,
              documentId: res.documentId || '',
              pageNumber: res.pageNumber || highlight.pageNumber || 1,
              color: res.color || highlight.color || '#ffeb3b',
              opacity: res.opacity ?? highlight.opacity ?? 0.3,
              quads: res.quads || highlight.quads || [],
              content: res.content || highlight.content || '',
              note: res.note || highlight.note || '',
              createdAt: res.createdAt || new Date().toISOString(),
              updatedAt: res.updatedAt || new Date().toISOString()
            }
          })),
          catchError(err => of(ViewerActions.createHighlightFailure({
            error: err.error?.message || err.message || 'Failed to create highlight'
          })))
        )
      )
    )
  );

  updateHighlight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.updateHighlight),
      switchMap(({ id, changes }) =>
        this.viewerService.updateHighlight(id, changes).pipe(
          map((res: any) => ViewerActions.updateHighlightSuccess({ highlight: res })),
          catchError(err => of(ViewerActions.updateHighlightFailure({
            error: err.error?.message || err.message || 'Failed to update highlight'
          })))
        )
      )
    )
  );

  deleteHighlight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.deleteHighlight),
      switchMap(({ id }) =>
        this.viewerService.deleteHighlight(id).pipe(
          map(() => ViewerActions.deleteHighlightSuccess({ id })),
          catchError(err => of(ViewerActions.deleteHighlightFailure({
            error: err.error?.message || err.message || 'Failed to delete highlight'
          })))
        )
      )
    )
  );

  loadBookmarks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadBookmarks),
      switchMap(({ documentId }) =>
        this.bookmarkService.getBookmarks(documentId).pipe(
          map((bookmarks: any[]) => ViewerActions.loadBookmarksSuccess({
            bookmarks: bookmarks.map(b => ({
              id: b.id,
              documentId: b.documentId || documentId,
              pageNumber: b.pageNumber || b.page,
              title: b.title || '',
              color: b.color || '#2196f3',
              favorite: b.favorite || b.pinned || false,
              sortOrder: b.sortOrder || 0,
              createdAt: b.createdAt || new Date().toISOString()
            }))
          })),
          catchError(err => of(ViewerActions.loadBookmarksFailure({
            error: err.error?.message || err.message || 'Failed to load bookmarks'
          })))
        )
      )
    )
  );

  createBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.createBookmark),
      switchMap(({ bookmark }) =>
        this.bookmarkService.createBookmark(bookmark).pipe(
          map((res: any) => ViewerActions.createBookmarkSuccess({
            bookmark: {
              id: res.id,
              documentId: res.documentId || '',
              pageNumber: res.pageNumber || bookmark.pageNumber || 1,
              title: res.title || bookmark.title || '',
              color: res.color || bookmark.color || '#2196f3',
              favorite: res.favorite || res.pinned || false,
              sortOrder: res.sortOrder || 0,
              createdAt: res.createdAt || new Date().toISOString()
            }
          })),
          catchError(err => of(ViewerActions.createBookmarkFailure({
            error: err.error?.message || err.message || 'Failed to create bookmark'
          })))
        )
      )
    )
  );

  updateBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.updateBookmark),
      switchMap(({ id, changes }) =>
        this.bookmarkService.updateBookmark(id, changes).pipe(
          map((res: any) => ViewerActions.updateBookmarkSuccess({ bookmark: res })),
          catchError(err => of(ViewerActions.updateBookmarkFailure({
            error: err.error?.message || err.message || 'Failed to update bookmark'
          })))
        )
      )
    )
  );

  deleteBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.deleteBookmark),
      switchMap(({ id }) =>
        this.bookmarkService.deleteBookmark(id).pipe(
          map(() => ViewerActions.deleteBookmarkSuccess({ id })),
          catchError(err => of(ViewerActions.deleteBookmarkFailure({
            error: err.error?.message || err.message || 'Failed to delete bookmark'
          })))
        )
      )
    )
  );

  loadComments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadComments),
      switchMap(({ documentId }) =>
        this.viewerService.getComments(documentId).pipe(
          map((comments: any[]) => ViewerActions.loadCommentsSuccess({
            comments: comments.map(c => ({
              id: c.id,
              documentId: c.documentId || documentId,
              pageNumber: c.pageNumber || c.page,
              annotationId: c.annotationId || c.annotation_id || '',
              author: c.author || c.userId || '',
              content: c.content || '',
              resolved: c.resolved || false,
              createdAt: c.createdAt || new Date().toISOString(),
              updatedAt: c.updatedAt || new Date().toISOString()
            }))
          })),
          catchError(err => of(ViewerActions.loadCommentsFailure({
            error: err.error?.message || err.message || 'Failed to load comments'
          })))
        )
      )
    )
  );

  createComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.createComment),
      switchMap(({ comment }) =>
        this.viewerService.createComment(comment).pipe(
          map((res: any) => ViewerActions.createCommentSuccess({
            comment: {
              id: res.id,
              documentId: res.documentId || '',
              pageNumber: res.pageNumber || comment.pageNumber || 1,
              annotationId: res.annotationId || comment.annotationId || '',
              author: res.author || comment.author || '',
              content: res.content || comment.content || '',
              resolved: res.resolved || false,
              createdAt: res.createdAt || new Date().toISOString(),
              updatedAt: res.updatedAt || new Date().toISOString()
            }
          })),
          catchError(err => of(ViewerActions.createCommentFailure({
            error: err.error?.message || err.message || 'Failed to create comment'
          })))
        )
      )
    )
  );

  updateComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.updateComment),
      switchMap(({ id, changes }) =>
        this.viewerService.updateComment(id, changes).pipe(
          map((res: any) => ViewerActions.updateCommentSuccess({ comment: res })),
          catchError(err => of(ViewerActions.updateCommentFailure({
            error: err.error?.message || err.message || 'Failed to update comment'
          })))
        )
      )
    )
  );

  deleteComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.deleteComment),
      switchMap(({ id }) =>
        this.viewerService.deleteComment(id).pipe(
          map(() => ViewerActions.deleteCommentSuccess({ id })),
          catchError(err => of(ViewerActions.deleteCommentFailure({
            error: err.error?.message || err.message || 'Failed to delete comment'
          })))
        )
      )
    )
  );

  loadSmartResumeData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadSmartResumeData),
      switchMap(({ documentId }) =>
        this.readingSessionService.getSmartResumeData(documentId).pipe(
          map((res: any) => ViewerActions.smartResumeDataLoaded({
            data: {
              documentId: res.document?.id || documentId,
              lastPage: res.history?.lastPage || 1,
              lastReadAt: res.history?.lastOpenedAt || res.history?.lastReadAt || new Date().toISOString(),
              zoom: res.history?.lastZoom || 1,
              theme: res.history?.lastTheme || 'light',
              sidebarOpen: res.history?.lastSidebarOpen ?? true,
              sidebarTab: 'thumbnails',
              scrollPosition: {
                x: res.history?.lastScrollX || 0,
                y: res.history?.lastScrollY || 0
              },
              windowSize: {
                width: res.history?.lastWindowWidth || 0,
                height: res.history?.lastWindowHeight || 0
              },
              readingMode: res.history?.lastReadingMode || 'normal'
            }
          })),
          catchError(err => of(ViewerActions.loadSmartResumeDataFailure({
            error: err.error?.message || err.message || 'Failed to load resume data'
          })))
        )
      )
    )
  );

  resumeFromPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.resumeFromPage),
      map(({ page }) => ViewerActions.setCurrentPage({ page }))
    )
  );

  startReadingSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.startReadingSession),
      switchMap(({ documentId, pageStart }) =>
        this.readingSessionService.startSession(documentId, pageStart).pipe(
          map((session: any) => ViewerActions.startReadingSessionSuccess({
            session: {
              id: session.id,
              documentId: session.documentId || documentId,
              startedAt: session.startedAt || new Date().toISOString(),
              pageStart: session.pageStart || pageStart
            }
          })),
          catchError(err => of(ViewerActions.startReadingSessionFailure({
            error: err.error?.message || err.message || 'Failed to start session'
          })))
        )
      )
    )
  );

  endReadingSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.endReadingSession),
      switchMap(() => {
        return of({ type: '[Viewer] End Session Success' });
      })
    )
  );

  printDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.printDocument),
      switchMap(({ config }) =>
        this.viewerService.print(config).pipe(
          map(() => ViewerActions.closePrintDialog()),
          catchError(err => of(ViewerActions.closePrintDialog()))
        )
      )
    )
  );

  loadFormFields$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewerActions.loadFormFields),
      switchMap(({ documentId }) =>
        this.viewerService.getDocumentInfo(documentId).pipe(
          map((res: any) => ViewerActions.loadFormFieldsSuccess({
            fields: (res.formFields || res.fields || []).map((f: any) => ({
              id: f.id || f.name,
              documentId: f.documentId || documentId,
              pageNumber: f.pageNumber || f.page || 1,
              type: f.type || 'text',
              name: f.name || '',
              value: f.value || f.defaultValue || '',
              defaultValue: f.defaultValue || '',
              x: f.xPosition || f.x || 0,
              y: f.yPosition || f.y || 0,
              width: f.width || 100,
              height: f.height || 20,
              required: f.required || false,
              readOnly: f.readOnly || false
            }))
          })),
          catchError(err => of(ViewerActions.loadFormFieldsFailure({
            error: err.error?.message || err.message || 'Failed to load form fields'
          })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private viewerService: ViewerService,
    private readingSessionService: ReadingSessionService,
    private annotationService: AnnotationService,
    private bookmarkService: BookmarkService
  ) {}
}
