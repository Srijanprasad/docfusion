import { createSelector, createFeatureSelector } from '@ngrx/store';
import { ReaderState, ViewMode } from './reader.state';

export const selectReaderState = createFeatureSelector<ReaderState>('reader');

export const selectDocumentId = createSelector(selectReaderState, s => s.documentId);
export const selectFilePath = createSelector(selectReaderState, s => s.filePath);
export const selectFileName = createSelector(selectReaderState, s => s.fileName);
export const selectTotalPages = createSelector(selectReaderState, s => s.totalPages);

export const selectCurrentPage = createSelector(selectReaderState, s => s.currentPage);
export const selectZoom = createSelector(selectReaderState, s => s.zoom);
export const selectRotation = createSelector(selectReaderState, s => s.rotation);
export const selectViewMode = createSelector(selectReaderState, s => s.viewMode);
export const selectReadingMode = createSelector(selectReaderState, s => s.readingMode);

export const selectSidebarOpen = createSelector(selectReaderState, s => s.sidebarOpen);
export const selectSidebarTab = createSelector(selectReaderState, s => s.sidebarTab);
export const selectSidebarWidth = createSelector(selectReaderState, s => s.sidebarWidth);

export const selectFullscreen = createSelector(selectReaderState, s => s.fullscreen);
export const selectDarkMode = createSelector(selectReaderState, s => s.darkMode);
export const selectSepiaMode = createSelector(selectReaderState, s => s.sepiaMode);
export const selectHighContrast = createSelector(selectReaderState, s => s.highContrast);
export const selectNightMode = createSelector(selectReaderState, s => s.nightMode);
export const selectCustomBackground = createSelector(selectReaderState, s => s.customBackground);
export const selectCustomPageColor = createSelector(selectReaderState, s => s.customPageColor);

export const selectPageImages = createSelector(selectReaderState, s => s.pageImages);
export const selectThumbnails = createSelector(selectReaderState, s => s.thumbnails);
export const selectPageDimensions = createSelector(selectReaderState, s => s.pageDimensions);
export const selectLoadingPages = createSelector(selectReaderState, s => s.loadingPages);

export const selectSearchQuery = createSelector(selectReaderState, s => s.searchQuery);
export const selectSearchResults = createSelector(selectReaderState, s => s.searchResults);
export const selectSearchOpen = createSelector(selectReaderState, s => s.searchOpen);
export const selectSearchCurrentMatch = createSelector(selectReaderState, s => s.searchCurrentMatch);
export const selectSearchTotalResults = createSelector(selectReaderState, s => s.searchTotalResults);

export const selectActiveTool = createSelector(selectReaderState, s => s.activeTool);
export const selectActiveColor = createSelector(selectReaderState, s => s.activeColor);
export const selectActiveOpacity = createSelector(selectReaderState, s => s.activeOpacity);
export const selectActiveLineWidth = createSelector(selectReaderState, s => s.activeLineWidth);
export const selectActiveFontSize = createSelector(selectReaderState, s => s.activeFontSize);
export const selectActiveFontFamily = createSelector(selectReaderState, s => s.activeFontFamily);

export const selectAnnotations = createSelector(selectReaderState, s => s.annotations);
export const selectCurrentPageAnnotations = createSelector(selectReaderState, s => s.currentPageAnnotations);
export const selectSelectedAnnotation = createSelector(selectReaderState, s => s.selectedAnnotation);

export const selectHighlights = createSelector(selectReaderState, s => s.highlights);
export const selectCurrentPageHighlights = createSelector(selectReaderState, s => s.currentPageHighlights);

export const selectBookmarks = createSelector(selectReaderState, s => s.bookmarks);
export const selectComments = createSelector(selectReaderState, s => s.comments);
export const selectDrawings = createSelector(selectReaderState, s => s.drawings);

export const selectCanZoomIn = createSelector(selectZoom, zoom => zoom < 10);
export const selectCanZoomOut = createSelector(selectZoom, zoom => zoom > 0.1);
export const selectCanUndo = createSelector(selectReaderState, s => s.canUndo);
export const selectCanRedo = createSelector(selectReaderState, s => s.canRedo);

export const selectReadingProgress = createSelector(
  selectCurrentPage, selectTotalPages,
  (current, total) => total > 0 ? Math.round((current / total) * 100) : 0
);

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

export const selectSmartResumeData = createSelector(selectReaderState, s => s.smartResumeData);
export const selectShowResumeDialog = createSelector(selectReaderState, s => s.showResumeDialog);
export const selectLoading = createSelector(selectReaderState, s => s.loading);
export const selectError = createSelector(selectReaderState, s => s.error);

export const selectFormFields = createSelector(selectReaderState, s => s.formFields);
export const selectPrintDialogOpen = createSelector(selectReaderState, s => s.printDialogOpen);
export const selectScrollPosition = createSelector(selectReaderState, s => s.scrollPosition);
export const selectWindowSize = createSelector(selectReaderState, s => s.windowSize);

export const selectPageImage = (pageNumber: number) =>
  createSelector(selectPageImages, images => images[pageNumber]);

export const selectThumbnail = (pageNumber: number) =>
  createSelector(selectThumbnails, thumbs => thumbs[pageNumber]);

export const selectIsPageLoading = (pageNumber: number) =>
  createSelector(selectLoadingPages, loading => loading.has(pageNumber));

export const selectPageDimension = (pageNumber: number) =>
  createSelector(selectPageDimensions, dims => dims[pageNumber]);

export const selectHasAnnotations = createSelector(
  selectAnnotations, annotations => annotations.length > 0
);

export const selectHasHighlights = createSelector(
  selectHighlights, highlights => highlights.length > 0
);

export const selectHasBookmarks = createSelector(
  selectBookmarks, bookmarks => bookmarks.length > 0
);

export const selectAnnotatedPages = createSelector(
  selectAnnotations, annotations => [...new Set(annotations.map(a => a.pageNumber))].sort((a, b) => a - b)
);

export const selectHighlightedPages = createSelector(
  selectHighlights, highlights => [...new Set(highlights.map(h => h.pageNumber))].sort((a, b) => a - b)
);

export const selectAnnotationsByPage = (pageNumber: number) =>
  createSelector(selectAnnotations, annotations =>
    annotations.filter(a => a.pageNumber === pageNumber)
  );

export const selectHighlightsByPage = (pageNumber: number) =>
  createSelector(selectHighlights, highlights =>
    highlights.filter(h => h.pageNumber === pageNumber)
  );

export const selectBookmarksByPage = (pageNumber: number) =>
  createSelector(selectBookmarks, bookmarks =>
    bookmarks.filter(b => b.pageNumber === pageNumber)
  );

export const selectDrawingsByPage = (pageNumber: number) =>
  createSelector(selectDrawings, drawings =>
    drawings.filter(d => d.pageNumber === pageNumber)
  );

export const selectCommentsByPage = (pageNumber: number) =>
  createSelector(selectComments, comments =>
    comments.filter(c => c.pageNumber === pageNumber)
  );

export const selectFormFieldsByPage = (pageNumber: number) =>
  createSelector(selectFormFields, fields =>
    fields.filter(f => f.pageNumber === pageNumber)
  );

export const selectSearchMatchAt = (index: number) =>
  createSelector(
    selectSearchResults,
    results => results?.results?.[index - 1] ?? null
  );

export const selectCurrentSearchMatch = createSelector(
  selectSearchResults, selectSearchCurrentMatch,
  (results, idx) => results?.results?.[idx - 1] ?? null
);

export const selectFavoriteBookmarks = createSelector(
  selectBookmarks, bookmarks => bookmarks.filter(b => b.favorite)
);

export const selectPageCount = createSelector(
  selectTotalPages, pages => pages
);

export const selectSession = createSelector(selectReaderState, s => s.session);
