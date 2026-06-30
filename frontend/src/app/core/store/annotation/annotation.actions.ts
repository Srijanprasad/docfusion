import { createAction, props } from '@ngrx/store';
import { Annotation } from '../../models/reading.model';

export const loadAnnotations = createAction(
  '[Annotation] Load Annotations',
  props<{ documentId: string; pageNumber?: number }>()
);
export const loadAnnotationsSuccess = createAction(
  '[Annotation] Load Annotations Success',
  props<{ annotations: Annotation[] }>()
);
export const loadAnnotationsFailure = createAction(
  '[Annotation] Load Annotations Failure',
  props<{ error: string }>()
);

export const createAnnotation = createAction(
  '[Annotation] Create Annotation',
  props<{ annotation: Partial<Annotation> }>()
);
export const createAnnotationSuccess = createAction(
  '[Annotation] Create Annotation Success',
  props<{ annotation: Annotation }>()
);
export const createAnnotationFailure = createAction(
  '[Annotation] Create Annotation Failure',
  props<{ error: string }>()
);

export const updateAnnotation = createAction(
  '[Annotation] Update Annotation',
  props<{ annotation: Annotation }>()
);
export const updateAnnotationSuccess = createAction(
  '[Annotation] Update Annotation Success',
  props<{ annotation: Annotation }>()
);
export const updateAnnotationFailure = createAction(
  '[Annotation] Update Annotation Failure',
  props<{ error: string }>()
);

export const deleteAnnotation = createAction(
  '[Annotation] Delete Annotation',
  props<{ annotationId: string }>()
);
export const deleteAnnotationSuccess = createAction(
  '[Annotation] Delete Annotation Success',
  props<{ annotationId: string }>()
);
export const deleteAnnotationFailure = createAction(
  '[Annotation] Delete Annotation Failure',
  props<{ error: string }>()
);

export const setSelectedAnnotation = createAction(
  '[Annotation] Set Selected Annotation',
  props<{ annotationId: string | null }>()
);

export const clearAnnotationError = createAction('[Annotation] Clear Error');

export const clearAnnotations = createAction('[Annotation] Clear Annotations');
