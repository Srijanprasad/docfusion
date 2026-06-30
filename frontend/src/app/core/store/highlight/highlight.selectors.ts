import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HighlightState } from './highlight.reducer';

export const selectHighlightState = createFeatureSelector<HighlightState>('highlight');

export const selectAllHighlights = createSelector(
  selectHighlightState,
  s => s.highlights
);

export const selectHighlightsByPage = (pageNumber: number) =>
  createSelector(selectAllHighlights, highlights =>
    highlights.filter(h => h.pageNumber === pageNumber)
  );

export const selectActiveHighlightColor = createSelector(
  selectHighlightState,
  s => s.activeColor
);

export const selectHighlightLoading = createSelector(
  selectHighlightState,
  s => s.loading
);

export const selectHighlightError = createSelector(
  selectHighlightState,
  s => s.error
);
