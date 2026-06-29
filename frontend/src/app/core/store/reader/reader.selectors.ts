import { createSelector, createFeatureSelector } from '@ngrx/store';
import { ReaderState } from './reader.reducer';

export const selectReaderState = createFeatureSelector<ReaderState>('reader');

export const selectDocumentId = createSelector(selectReaderState, s => s.documentId);
export const selectFilePath = createSelector(selectReaderState, s => s.filePath);
export const selectCurrentPage = createSelector(selectReaderState, s => s.currentPage);
export const selectTotalPages = createSelector(selectReaderState, s => s.totalPages);
export const selectZoom = createSelector(selectReaderState, s => s.zoom);
export const selectRotation = createSelector(selectReaderState, s => s.rotation);
export const selectViewMode = createSelector(selectReaderState, s => s.viewMode);
export const selectTheme = createSelector(selectReaderState, s => s.theme);
export const selectReadingMode = createSelector(selectReaderState, s => s.readingMode);
export const selectSidebarOpen = createSelector(selectReaderState, s => s.sidebarOpen);
export const selectSidebarTab = createSelector(selectReaderState, s => s.sidebarTab);
export const selectSidebarWidth = createSelector(selectReaderState, s => s.sidebarWidth);
export const selectFullscreen = createSelector(selectReaderState, s => s.fullscreen);
export const selectSession = createSelector(selectReaderState, s => s.session);
export const selectSmartResumeData = createSelector(selectReaderState, s => s.smartResumeData);
export const selectShowResumeDialog = createSelector(selectReaderState, s => s.showResumeDialog);
export const selectPageImages = createSelector(selectReaderState, s => s.pageImages);
export const selectThumbnails = createSelector(selectReaderState, s => s.thumbnails);
export const selectLoadingPages = createSelector(selectReaderState, s => s.loadingPages);
export const selectReaderLoading = createSelector(selectReaderState, s => s.loading);
export const selectReaderError = createSelector(selectReaderState, s => s.error);

export const selectPageImage = (pageNumber: number) =>
  createSelector(selectPageImages, images => images[pageNumber]);

export const selectThumbnail = (pageNumber: number) =>
  createSelector(selectThumbnails, thumbs => thumbs[pageNumber]);

export const selectIsPageLoading = (pageNumber: number) =>
  createSelector(selectLoadingPages, loading => loading.has(pageNumber));

export const selectReadingProgress = createSelector(
  selectCurrentPage, selectTotalPages,
  (current, total) => total > 0 ? Math.round((current / total) * 100) : 0
);

export const selectCanZoomIn = createSelector(selectZoom, zoom => zoom < 5);
export const selectCanZoomOut = createSelector(selectZoom, zoom => zoom > 0.25);

export const selectPageRange = createSelector(
  selectCurrentPage, selectTotalPages, selectViewMode,
  (page, total, mode) => {
    if (mode === 'single' || mode === 'continuous') return [page];
    if (mode === 'facing') {
      const left = page % 2 === 0 ? page - 1 : page;
      const right = left + 1;
      return right <= total ? [left, right] : [left];
    }
    const cover = 1;
    if (page === cover) return [cover];
    const adjusted = page - 1;
    const left = adjusted % 2 === 0 ? adjusted : adjusted - 1;
    const right = left + 1;
    const pages = [left, right].filter(p => p >= 2 && p <= total);
    return pages.length > 0 ? pages : [cover];
  }
);
