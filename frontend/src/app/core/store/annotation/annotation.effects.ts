import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { ViewerService } from '../../../modules/reader/services/viewer.service';
import * as AnnotationActions from './annotation.actions';

@Injectable()
export class AnnotationEffects {
  loadAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.loadAnnotations),
      switchMap(({ documentId, pageNumber }) =>
        this.viewerService.getAnnotations(documentId, pageNumber).pipe(
          map(annotations => AnnotationActions.loadAnnotationsSuccess({ annotations })),
          catchError(err => of(AnnotationActions.loadAnnotationsFailure({
            error: err.error?.message || 'Failed to load annotations'
          })))
        )
      )
    )
  );

  createAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.createAnnotation),
      switchMap(({ annotation }) =>
        this.viewerService.createAnnotation(annotation).pipe(
          map(created => AnnotationActions.createAnnotationSuccess({ annotation: created })),
          catchError(err => of(AnnotationActions.createAnnotationFailure({
            error: err.error?.message || 'Failed to create annotation'
          })))
        )
      )
    )
  );

  updateAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotation),
      switchMap(({ annotation }) =>
        this.viewerService.updateAnnotation(annotation.id, annotation).pipe(
          map(updated => AnnotationActions.updateAnnotationSuccess({ annotation: updated })),
          catchError(err => of(AnnotationActions.updateAnnotationFailure({
            error: err.error?.message || 'Failed to update annotation'
          })))
        )
      )
    )
  );

  deleteAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.deleteAnnotation),
      switchMap(({ annotationId }) =>
        this.viewerService.deleteAnnotation(annotationId).pipe(
          map(() => AnnotationActions.deleteAnnotationSuccess({ annotationId })),
          catchError(err => of(AnnotationActions.deleteAnnotationFailure({
            error: err.error?.message || 'Failed to delete annotation'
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
