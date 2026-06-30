import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { ViewerService } from '../../../modules/reader/services/viewer.service';
import * as HighlightActions from './highlight.actions';

@Injectable()
export class HighlightEffects {
  loadHighlights$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HighlightActions.loadHighlights),
      switchMap(({ documentId, pageNumber }) =>
        this.viewerService.getHighlights(documentId, pageNumber).pipe(
          map(highlights => HighlightActions.loadHighlightsSuccess({ highlights })),
          catchError(err => of(HighlightActions.loadHighlightsFailure({
            error: err.error?.message || 'Failed to load highlights'
          })))
        )
      )
    )
  );

  createHighlight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HighlightActions.createHighlight),
      switchMap(({ highlight }) =>
        this.viewerService.createHighlight(highlight).pipe(
          map(created => HighlightActions.createHighlightSuccess({ highlight: created })),
          catchError(err => of(HighlightActions.createHighlightFailure({
            error: err.error?.message || 'Failed to create highlight'
          })))
        )
      )
    )
  );

  updateHighlight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HighlightActions.updateHighlight),
      switchMap(({ highlight }) =>
        this.viewerService.updateHighlight(highlight.id, highlight).pipe(
          map(updated => HighlightActions.updateHighlightSuccess({ highlight: updated })),
          catchError(err => of(HighlightActions.updateHighlightFailure({
            error: err.error?.message || 'Failed to update highlight'
          })))
        )
      )
    )
  );

  deleteHighlight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HighlightActions.deleteHighlight),
      switchMap(({ highlightId }) =>
        this.viewerService.deleteHighlight(highlightId).pipe(
          map(() => HighlightActions.deleteHighlightSuccess({ highlightId })),
          catchError(err => of(HighlightActions.deleteHighlightFailure({
            error: err.error?.message || 'Failed to delete highlight'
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
