import { createReducer, on } from '@ngrx/store';
import { ReadingSession, SmartResumeData } from '../../models/reading.model';
import * as ViewerActions from './reader.actions';

export interface ReaderState {
  documentId: string | null;
  filePath: string | null;
  currentPage: number;
  totalPages: number;
  zoom: number;
  rotation: number;
  viewMode: 'single' | 'continuous' | 'facing' | 'cover-facing';
  theme: string;
  readingMode: string;
  sidebarOpen: boolean;
  sidebarTab: string;
  sidebarWidth: number;
  fullscreen: boolean;
  session: ReadingSession | null;
  smartResumeData: SmartResumeData | null;
  showResumeDialog: boolean;
  pageImages: Record<number, string>;
  thumbnails: Record<number, string>;
  loadingPages: Set<number>;
  loading: boolean;
  error: string | null;
}

function initialLoadingPages(): Set<number> {
  return new Set();
}

export const initialState: ReaderState = {
  documentId: null,
  filePath: null,
  currentPage: 1,
  totalPages: 0,
  zoom: 1,
  rotation: 0,
  viewMode: 'single',
  theme: 'light',
  readingMode: 'scroll',
  sidebarOpen: true,
  sidebarTab: 'thumbnails',
  sidebarWidth: 280,
  fullscreen: false,
  session: null,
  smartResumeData: null,
  showResumeDialog: false,
  pageImages: {},
  thumbnails: {},
  loadingPages: initialLoadingPages(),
  loading: false,
  error: null
};

export const readerReducer = createReducer(
  initialState,
  on(ViewerActions.openDocument, (state) => ({ ...state, loading: true, error: null })),
  on(ViewerActions.openDocumentSuccess, (state, { documentId, pageCount, metadata }) => ({
    ...state,
    documentId,
    totalPages: pageCount,
    currentPage: 1,
    loading: false,
    error: null
  })),
  on(ViewerActions.openDocumentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.closeDocument, () => initialState),

  on(ViewerActions.setCurrentPage, (state, { page }) => ({
    ...state,
    currentPage: Math.max(1, Math.min(page, state.totalPages))
  })),
  on(ViewerActions.navigateToPage, (state, { page }) => ({
    ...state,
    currentPage: Math.max(1, Math.min(page, state.totalPages))
  })),

  on(ViewerActions.setZoom, (state, { zoom }) => ({
    ...state,
    zoom: Math.max(0.25, Math.min(zoom, 5))
  })),
  on(ViewerActions.zoomIn, (state) => ({
    ...state,
    zoom: Math.min(state.zoom + 0.25, 5)
  })),
  on(ViewerActions.zoomOut, (state) => ({
    ...state,
    zoom: Math.max(state.zoom - 0.25, 0.25)
  })),
  on(ViewerActions.zoomToFit, (state) => ({ ...state, zoom: 1 })),
  on(ViewerActions.zoomToWidth, (state) => ({ ...state, zoom: 1.5 })),

  on(ViewerActions.setRotation, (state, { rotation }) => ({ ...state, rotation: rotation % 360 })),
  on(ViewerActions.rotateClockwise, (state) => ({ ...state, rotation: (state.rotation + 90) % 360 })),
  on(ViewerActions.rotateCounterClockwise, (state) => ({
    ...state, rotation: (state.rotation - 90 + 360) % 360
  })),

  on(ViewerActions.setViewMode, (state, { mode }) => ({ ...state, viewMode: mode })),
  on(ViewerActions.toggleSidebar, (state) => ({ ...state, sidebarOpen: !state.sidebarOpen })),
  on(ViewerActions.setSidebarTab, (state, { tab }) => ({ ...state, sidebarTab: tab })),
  on(ViewerActions.setSidebarWidth, (state, { width }) => ({
    ...state, sidebarWidth: Math.max(200, Math.min(width, 500))
  })),

  on(ViewerActions.setTheme, (state, { theme }) => ({ ...state, theme })),
  on(ViewerActions.setReadingMode, (state, { mode }) => ({ ...state, readingMode: mode })),

  on(ViewerActions.loadPageImageSuccess, (state, { pageNumber, imageUrl }) => ({
    ...state,
    pageImages: { ...state.pageImages, [pageNumber]: imageUrl },
    loadingPages: new Set([...state.loadingPages].filter(p => p !== pageNumber))
  })),
  on(ViewerActions.loadPageImageFailure, (state, { pageNumber }) => ({
    ...state,
    loadingPages: new Set([...state.loadingPages].filter(p => p !== pageNumber))
  })),
  on(ViewerActions.loadThumbnailSuccess, (state, { pageNumber, thumbnailUrl }) => ({
    ...state,
    thumbnails: { ...state.thumbnails, [pageNumber]: thumbnailUrl }
  })),
  on(ViewerActions.setPageLoading, (state, { pageNumber, loading }) => {
    const next = new Set(state.loadingPages);
    if (loading) next.add(pageNumber);
    else next.delete(pageNumber);
    return { ...state, loadingPages: next };
  }),

  on(ViewerActions.setFullscreen, (state, { fullscreen }) => ({ ...state, fullscreen })),

  on(ViewerActions.loadSmartResumeData, (state) => ({ ...state, loading: true })),
  on(ViewerActions.loadSmartResumeDataSuccess, (state, { resumeData }) => ({
    ...state,
    smartResumeData: resumeData,
    showResumeDialog: !resumeData.history.completed,
    documentId: resumeData.document.id,
    totalPages: resumeData.document.pageCount,
    currentPage: resumeData.history.lastPage || 1,
    loading: false
  })),
  on(ViewerActions.loadSmartResumeDataFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(ViewerActions.startReadingSessionSuccess, (state, { session }) => ({
    ...state, session
  })),
  on(ViewerActions.resumeFromPage, (state, { page }) => ({
    ...state, currentPage: page, showResumeDialog: false
  })),
  on(ViewerActions.startOver, (state) => ({
    ...state, currentPage: 1, showResumeDialog: false
  })),
  on(ViewerActions.hideResumeDialog, (state) => ({
    ...state, showResumeDialog: false
  }))
);
