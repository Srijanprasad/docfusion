import { createAction, props } from '@ngrx/store';

export const loadHighlights = createAction(
  '[Highlight] Load Highlights',
  props<{ documentId: string; pageNumber?: number }>()
);
export const loadHighlightsSuccess = createAction(
  '[Highlight] Load Highlights Success',
  props<{ highlights: any[] }>()
);
export const loadHighlightsFailure = createAction(
  '[Highlight] Load Highlights Failure',
  props<{ error: string }>()
);

export const createHighlight = createAction(
  '[Highlight] Create Highlight',
  props<{ highlight: any }>()
);
export const createHighlightSuccess = createAction(
  '[Highlight] Create Highlight Success',
  props<{ highlight: any }>()
);
export const createHighlightFailure = createAction(
  '[Highlight] Create Highlight Failure',
  props<{ error: string }>()
);

export const updateHighlight = createAction(
  '[Highlight] Update Highlight',
  props<{ highlight: any }>()
);
export const updateHighlightSuccess = createAction(
  '[Highlight] Update Highlight Success',
  props<{ highlight: any }>()
);
export const updateHighlightFailure = createAction(
  '[Highlight] Update Highlight Failure',
  props<{ error: string }>()
);

export const deleteHighlight = createAction(
  '[Highlight] Delete Highlight',
  props<{ highlightId: string }>()
);
export const deleteHighlightSuccess = createAction(
  '[Highlight] Delete Highlight Success',
  props<{ highlightId: string }>()
);
export const deleteHighlightFailure = createAction(
  '[Highlight] Delete Highlight Failure',
  props<{ error: string }>()
);

export const setActiveHighlightColor = createAction(
  '[Highlight] Set Active Color',
  props<{ color: string }>()
);

export const clearHighlights = createAction('[Highlight] Clear Highlights');

export const clearHighlightError = createAction('[Highlight] Clear Error');
