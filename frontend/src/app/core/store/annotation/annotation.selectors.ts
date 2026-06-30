import { createFeatureSelector, createSelector, props } from '@ngrx/store';
import { AnnotationState } from './annotation.reducer';

export const selectAnnotationState = createFeatureSelector<AnnotationState>('annotation');

export const selectAllAnnotations = createSelector(
  selectAnnotationState,
  s => s.annotations
);

export const selectAnnotationsByDocument = (documentId: string) =>
  createSelector(selectAllAnnotations, annotations =>
    annotations.filter(a => a.documentId === documentId)
  );

export const selectAnnotationsByPage = (pageNumber: number) =>
  createSelector(selectAllAnnotations, annotations =>
    annotations.filter(a => a.pageNumber === pageNumber)
  );

export const selectSelectedAnnotation = createSelector(
  selectAnnotationState,
  s => s.selectedAnnotationId
    ? s.annotations.find(a => a.id === s.selectedAnnotationId) || null
    : null
);

export const selectAnnotationLoading = createSelector(
  selectAnnotationState,
  s => s.loading
);

export const selectAnnotationError = createSelector(
  selectAnnotationState,
  s => s.error
);

export const selectSelectedAnnotationId = createSelector(
  selectAnnotationState,
  s => s.selectedAnnotationId
);
