import { createReducer, on } from '@ngrx/store';
import { Annotation } from '../../models/reading.model';
import * as AnnotationActions from './annotation.actions';

export interface AnnotationState {
  annotations: Annotation[];
  selectedAnnotationId: string | null;
  loading: boolean;
  error: string | null;
}

export const initialState: AnnotationState = {
  annotations: [],
  selectedAnnotationId: null,
  loading: false,
  error: null
};

export const annotationReducer = createReducer(
  initialState,

  on(AnnotationActions.loadAnnotations, (state) => ({
    ...state, loading: true, error: null
  })),
  on(AnnotationActions.loadAnnotationsSuccess, (state, { annotations }) => ({
    ...state, annotations, loading: false, error: null
  })),
  on(AnnotationActions.loadAnnotationsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(AnnotationActions.createAnnotation, (state) => ({
    ...state, loading: true, error: null
  })),
  on(AnnotationActions.createAnnotationSuccess, (state, { annotation }) => ({
    ...state,
    annotations: [...state.annotations, annotation],
    loading: false,
    error: null
  })),
  on(AnnotationActions.createAnnotationFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(AnnotationActions.updateAnnotation, (state) => ({
    ...state, loading: true, error: null
  })),
  on(AnnotationActions.updateAnnotationSuccess, (state, { annotation }) => ({
    ...state,
    annotations: state.annotations.map(a => a.id === annotation.id ? annotation : a),
    loading: false,
    error: null
  })),
  on(AnnotationActions.updateAnnotationFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(AnnotationActions.deleteAnnotation, (state) => ({
    ...state, loading: true, error: null
  })),
  on(AnnotationActions.deleteAnnotationSuccess, (state, { annotationId }) => ({
    ...state,
    annotations: state.annotations.filter(a => a.id !== annotationId),
    selectedAnnotationId: state.selectedAnnotationId === annotationId
      ? null : state.selectedAnnotationId,
    loading: false,
    error: null
  })),
  on(AnnotationActions.deleteAnnotationFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(AnnotationActions.setSelectedAnnotation, (state, { annotationId }) => ({
    ...state, selectedAnnotationId: annotationId
  })),

  on(AnnotationActions.clearAnnotationError, (state) => ({
    ...state, error: null
  })),

  on(AnnotationActions.clearAnnotations, () => initialState)
);
