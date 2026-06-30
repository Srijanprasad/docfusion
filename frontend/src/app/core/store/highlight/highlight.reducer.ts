import { createReducer, on } from '@ngrx/store';
import * as HighlightActions from './highlight.actions';

export interface HighlightState {
  highlights: any[];
  activeColor: string;
  loading: boolean;
  error: string | null;
}

export const initialState: HighlightState = {
  highlights: [],
  activeColor: '#FFEB3B',
  loading: false,
  error: null
};

export const highlightReducer = createReducer(
  initialState,

  on(HighlightActions.loadHighlights, (state) => ({
    ...state, loading: true, error: null
  })),
  on(HighlightActions.loadHighlightsSuccess, (state, { highlights }) => ({
    ...state, highlights, loading: false, error: null
  })),
  on(HighlightActions.loadHighlightsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(HighlightActions.createHighlight, (state) => ({
    ...state, loading: true, error: null
  })),
  on(HighlightActions.createHighlightSuccess, (state, { highlight }) => ({
    ...state,
    highlights: [...state.highlights, highlight],
    loading: false,
    error: null
  })),
  on(HighlightActions.createHighlightFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(HighlightActions.updateHighlight, (state) => ({
    ...state, loading: true, error: null
  })),
  on(HighlightActions.updateHighlightSuccess, (state, { highlight }) => ({
    ...state,
    highlights: state.highlights.map(h => h.id === highlight.id ? highlight : h),
    loading: false,
    error: null
  })),
  on(HighlightActions.updateHighlightFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(HighlightActions.deleteHighlight, (state) => ({
    ...state, loading: true, error: null
  })),
  on(HighlightActions.deleteHighlightSuccess, (state, { highlightId }) => ({
    ...state,
    highlights: state.highlights.filter(h => h.id !== highlightId),
    loading: false,
    error: null
  })),
  on(HighlightActions.deleteHighlightFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(HighlightActions.setActiveHighlightColor, (state, { color }) => ({
    ...state, activeColor: color
  })),

  on(HighlightActions.clearHighlightError, (state) => ({
    ...state, error: null
  })),

  on(HighlightActions.clearHighlights, () => initialState)
);
