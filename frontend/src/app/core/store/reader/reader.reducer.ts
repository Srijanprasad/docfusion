import { createReducer, on } from '@ngrx/store';
import { initialReaderState, ReaderState, ReadingMode } from './reader.state';
import * as ViewerActions from './reader.actions';

function clampPage(page: number, total: number): number {
  return Math.max(1, Math.min(page, Math.max(1, total)));
}

function clampZoom(zoom: number): number {
  return Math.max(0.1, Math.min(zoom, 10));
}

function clampRotation(rotation: number): number {
  return ((rotation % 360) + 360) % 360;
}

function clampSidebarWidth(width: number): number {
  return Math.max(180, Math.min(width, 600));
}

export const readerReducer = createReducer(
  initialReaderState,

  on(ViewerActions.openDocument, (state) => ({
    ...state, loading: true, error: null
  })),
  on(ViewerActions.openDocumentSuccess, (state, { documentId, filePath, totalPages, metadata }) => ({
    ...state,
    documentId,
    filePath,
    fileName: metadata?.name || filePath?.split('/').pop() || null,
    totalPages,
    currentPage: 1,
    loading: false,
    error: null
  })),
  on(ViewerActions.openDocumentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.closeDocument, () => initialReaderState),

  on(ViewerActions.saveDocument, (state) => ({
    ...state, loading: true, error: null
  })),
  on(ViewerActions.saveDocumentSuccess, (state) => ({
    ...state, loading: false
  })),
  on(ViewerActions.saveDocumentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(ViewerActions.setCurrentPage, (state, { page }) => ({
    ...state,
    currentPage: clampPage(page, state.totalPages)
  })),
  on(ViewerActions.nextPage, (state) => ({
    ...state,
    currentPage: clampPage(state.currentPage + 1, state.totalPages)
  })),
  on(ViewerActions.previousPage, (state) => ({
    ...state,
    currentPage: clampPage(state.currentPage - 1, state.totalPages)
  })),
  on(ViewerActions.firstPage, (state) => ({
    ...state, currentPage: 1
  })),
  on(ViewerActions.lastPage, (state) => ({
    ...state, currentPage: Math.max(1, state.totalPages)
  })),
  on(ViewerActions.goToPage, (state, { page }) => ({
    ...state,
    currentPage: clampPage(page, state.totalPages)
  })),

  on(ViewerActions.setZoom, (state, { zoom }) => ({
    ...state, zoom: clampZoom(zoom)
  })),
  on(ViewerActions.zoomIn, (state) => ({
    ...state, zoom: clampZoom(state.zoom + 0.25)
  })),
  on(ViewerActions.zoomOut, (state) => ({
    ...state, zoom: clampZoom(state.zoom - 0.25)
  })),
  on(ViewerActions.zoomToFit, (state) => ({
    ...state, zoom: clampZoom(1)
  })),
  on(ViewerActions.zoomToWidth, (state) => ({
    ...state, zoom: clampZoom(1.5)
  })),
  on(ViewerActions.zoomToHeight, (state) => ({
    ...state, zoom: clampZoom(1.25)
  })),
  on(ViewerActions.zoomToActual, (state) => ({
    ...state, zoom: clampZoom(1)
  })),
  on(ViewerActions.zoomToCustom, (state, { zoom }) => ({
    ...state, zoom: clampZoom(zoom)
  })),

  on(ViewerActions.setViewMode, (state, { mode }) => ({
    ...state, viewMode: mode
  })),
  on(ViewerActions.setReadingMode, (state, { mode }) => ({
    ...state, readingMode: mode
  })),
  on(ViewerActions.setDarkMode, (state, { enabled }) => ({
    ...state, darkMode: enabled, readingMode: (enabled ? 'dark' : 'normal') as ReadingMode
  })),
  on(ViewerActions.setSepiaMode, (state, { enabled }) => ({
    ...state, sepiaMode: enabled, readingMode: (enabled ? 'sepia' : 'normal') as ReadingMode
  })),
  on(ViewerActions.setHighContrast, (state, { enabled }) => ({
    ...state, highContrast: enabled, readingMode: (enabled ? 'high-contrast' : 'normal') as ReadingMode
  })),
  on(ViewerActions.setNightMode, (state, { enabled }) => ({
    ...state, nightMode: enabled, readingMode: (enabled ? 'night' : 'normal') as ReadingMode
  })),
  on(ViewerActions.setCustomBackground, (state, { color }) => ({
    ...state, customBackground: color, readingMode: 'custom' as ReadingMode
  })),
  on(ViewerActions.setCustomPageColor, (state, { color }) => ({
    ...state, customPageColor: color
  })),

  on(ViewerActions.toggleSidebar, (state) => ({
    ...state, sidebarOpen: !state.sidebarOpen
  })),
  on(ViewerActions.setSidebarOpen, (state, { open }) => ({
    ...state, sidebarOpen: open
  })),
  on(ViewerActions.setSidebarTab, (state, { tab }) => ({
    ...state, sidebarTab: tab
  })),
  on(ViewerActions.setSidebarWidth, (state, { width }) => ({
    ...state, sidebarWidth: clampSidebarWidth(width)
  })),

  on(ViewerActions.toggleFullscreen, (state) => ({
    ...state, fullscreen: !state.fullscreen
  })),
  on(ViewerActions.setFullscreen, (state, { fullscreen }) => ({
    ...state, fullscreen
  })),
  on(ViewerActions.rotateClockwise, (state) => ({
    ...state, rotation: clampRotation(state.rotation + 90)
  })),
  on(ViewerActions.rotateCounterClockwise, (state) => ({
    ...state, rotation: clampRotation(state.rotation - 90)
  })),
  on(ViewerActions.setRotation, (state, { rotation }) => ({
    ...state, rotation: clampRotation(rotation)
  })),

  on(ViewerActions.renderPage, (state, { pageNumber }) => {
    const next = new Set(state.loadingPages);
    next.add(pageNumber);
    return { ...state, loadingPages: next };
  }),
  on(ViewerActions.renderPageSuccess, (state, { pageNumber, imageData }) => {
    const next = new Set(state.loadingPages);
    next.delete(pageNumber);
    return {
      ...state,
      pageImages: { ...state.pageImages, [pageNumber]: imageData },
      loadingPages: next
    };
  }),
  on(ViewerActions.renderPageFailure, (state, { pageNumber }) => {
    const next = new Set(state.loadingPages);
    next.delete(pageNumber);
    return { ...state, loadingPages: next };
  }),
  on(ViewerActions.loadThumbnailSuccess, (state, { pageNumber, imageData }) => ({
    ...state,
    thumbnails: { ...state.thumbnails, [pageNumber]: imageData }
  })),
  on(ViewerActions.loadPageDimensionsSuccess, (state, { pageNumber, width, height }) => ({
    ...state,
    pageDimensions: { ...state.pageDimensions, [pageNumber]: { width, height } }
  })),

  on(ViewerActions.openSearch, (state) => ({
    ...state, searchOpen: true
  })),
  on(ViewerActions.closeSearch, (state) => ({
    ...state, searchOpen: false, searchQuery: '', searchResults: null, searchCurrentMatch: 0, searchTotalResults: 0
  })),
  on(ViewerActions.searchDocument, (state, { query }) => ({
    ...state, searchQuery: query, searchCurrentMatch: 0, searchTotalResults: 0
  })),
  on(ViewerActions.searchDocumentSuccess, (state, { results }) => ({
    ...state,
    searchResults: results,
    searchTotalResults: results.totalResults,
    searchCurrentMatch: results.results.length > 0 ? 1 : 0
  })),
  on(ViewerActions.searchDocumentFailure, (state, { error }) => ({
    ...state, error
  })),
  on(ViewerActions.nextSearchMatch, (state) => ({
    ...state,
    searchCurrentMatch: state.searchTotalResults > 0
      ? (state.searchCurrentMatch % state.searchTotalResults) + 1
      : 0
  })),
  on(ViewerActions.previousSearchMatch, (state) => ({
    ...state,
    searchCurrentMatch: state.searchTotalResults > 0
      ? ((state.searchCurrentMatch - 2 + state.searchTotalResults) % state.searchTotalResults) + 1
      : 0
  })),
  on(ViewerActions.clearSearch, (state) => ({
    ...state, searchQuery: '', searchResults: null, searchCurrentMatch: 0, searchTotalResults: 0
  })),

  on(ViewerActions.setActiveTool, (state, { tool }) => ({
    ...state, activeTool: tool
  })),
  on(ViewerActions.setActiveColor, (state, { color }) => ({
    ...state, activeColor: color
  })),
  on(ViewerActions.setActiveOpacity, (state, { opacity }) => ({
    ...state, activeOpacity: Math.max(0, Math.min(opacity, 1))
  })),
  on(ViewerActions.setActiveLineWidth, (state, { width }) => ({
    ...state, activeLineWidth: Math.max(0.5, Math.min(width, 50))
  })),
  on(ViewerActions.setActiveFontSize, (state, { size }) => ({
    ...state, activeFontSize: Math.max(6, Math.min(size, 72))
  })),
  on(ViewerActions.setActiveFontFamily, (state, { family }) => ({
    ...state, activeFontFamily: family
  })),

  on(ViewerActions.loadAnnotations, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.loadAnnotationsSuccess, (state, { annotations }) => ({
    ...state,
    annotations,
    currentPageAnnotations: annotations.filter(a => a.pageNumber === state.currentPage),
    loading: false
  })),
  on(ViewerActions.loadAnnotationsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.createAnnotation, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.createAnnotationSuccess, (state, { annotation }) => ({
    ...state,
    annotations: [...state.annotations, annotation],
    currentPageAnnotations: state.currentPage === annotation.pageNumber
      ? [...state.currentPageAnnotations, annotation]
      : state.currentPageAnnotations,
    selectedAnnotation: annotation,
    loading: false
  })),
  on(ViewerActions.createAnnotationFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.updateAnnotation, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.updateAnnotationSuccess, (state, { annotation }) => ({
    ...state,
    annotations: state.annotations.map(a => a.id === annotation.id ? annotation : a),
    currentPageAnnotations: state.currentPageAnnotations.map(a => a.id === annotation.id ? annotation : a),
    selectedAnnotation: state.selectedAnnotation?.id === annotation.id ? annotation : state.selectedAnnotation,
    loading: false
  })),
  on(ViewerActions.updateAnnotationFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.deleteAnnotation, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.deleteAnnotationSuccess, (state, { id }) => ({
    ...state,
    annotations: state.annotations.filter(a => a.id !== id),
    currentPageAnnotations: state.currentPageAnnotations.filter(a => a.id !== id),
    selectedAnnotation: state.selectedAnnotation?.id === id ? null : state.selectedAnnotation,
    loading: false
  })),
  on(ViewerActions.deleteAnnotationFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.selectAnnotation, (state, { annotation }) => ({
    ...state, selectedAnnotation: annotation
  })),
  on(ViewerActions.duplicateAnnotation, (state, { id }) => {
    const original = state.annotations.find(a => a.id === id);
    if (!original) return state;
    const dup = { ...original, id: crypto.randomUUID() };
    return {
      ...state,
      annotations: [...state.annotations, dup],
      currentPageAnnotations: state.currentPage === dup.pageNumber
        ? [...state.currentPageAnnotations, dup]
        : state.currentPageAnnotations
    };
  }),
  on(ViewerActions.lockAnnotation, (state, { id }) => ({
    ...state,
    annotations: state.annotations.map(a => a.id === id ? { ...a, locked: true } : a),
    currentPageAnnotations: state.currentPageAnnotations.map(a => a.id === id ? { ...a, locked: true } : a)
  })),
  on(ViewerActions.unlockAnnotation, (state, { id }) => ({
    ...state,
    annotations: state.annotations.map(a => a.id === id ? { ...a, locked: false } : a),
    currentPageAnnotations: state.currentPageAnnotations.map(a => a.id === id ? { ...a, locked: false } : a)
  })),

  on(ViewerActions.loadHighlights, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.loadHighlightsSuccess, (state, { highlights }) => ({
    ...state,
    highlights,
    currentPageHighlights: highlights.filter(h => h.pageNumber === state.currentPage),
    loading: false
  })),
  on(ViewerActions.loadHighlightsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.createHighlight, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.createHighlightSuccess, (state, { highlight }) => ({
    ...state,
    highlights: [...state.highlights, highlight],
    currentPageHighlights: state.currentPage === highlight.pageNumber
      ? [...state.currentPageHighlights, highlight]
      : state.currentPageHighlights,
    loading: false
  })),
  on(ViewerActions.createHighlightFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.updateHighlight, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.updateHighlightSuccess, (state, { highlight }) => ({
    ...state,
    highlights: state.highlights.map(h => h.id === highlight.id ? highlight : h),
    currentPageHighlights: state.currentPageHighlights.map(h => h.id === highlight.id ? highlight : h),
    loading: false
  })),
  on(ViewerActions.updateHighlightFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.deleteHighlight, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.deleteHighlightSuccess, (state, { id }) => ({
    ...state,
    highlights: state.highlights.filter(h => h.id !== id),
    currentPageHighlights: state.currentPageHighlights.filter(h => h.id !== id),
    loading: false
  })),
  on(ViewerActions.deleteHighlightFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(ViewerActions.loadBookmarks, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.loadBookmarksSuccess, (state, { bookmarks }) => ({
    ...state, bookmarks, loading: false
  })),
  on(ViewerActions.loadBookmarksFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.createBookmark, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.createBookmarkSuccess, (state, { bookmark }) => ({
    ...state, bookmarks: [...state.bookmarks, bookmark], loading: false
  })),
  on(ViewerActions.createBookmarkFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.updateBookmark, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.updateBookmarkSuccess, (state, { bookmark }) => ({
    ...state,
    bookmarks: state.bookmarks.map(b => b.id === bookmark.id ? bookmark : b),
    loading: false
  })),
  on(ViewerActions.updateBookmarkFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.deleteBookmark, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.deleteBookmarkSuccess, (state, { id }) => ({
    ...state, bookmarks: state.bookmarks.filter(b => b.id !== id), loading: false
  })),
  on(ViewerActions.deleteBookmarkFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.toggleFavoriteBookmark, (state, { id }) => ({
    ...state,
    bookmarks: state.bookmarks.map(b =>
      b.id === id ? { ...b, favorite: !b.favorite } : b
    )
  })),
  on(ViewerActions.reorderBookmarks, (state, { ids }) => {
    const map = new Map(state.bookmarks.map(b => [b.id, b]));
    const reordered = ids.map(id => map.get(id)).filter(Boolean) as typeof state.bookmarks;
    const remaining = state.bookmarks.filter(b => !ids.includes(b.id));
    return { ...state, bookmarks: [...reordered, ...remaining] };
  }),

  on(ViewerActions.loadComments, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.loadCommentsSuccess, (state, { comments }) => ({
    ...state, comments, loading: false
  })),
  on(ViewerActions.loadCommentsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.createComment, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.createCommentSuccess, (state, { comment }) => ({
    ...state, comments: [...state.comments, comment], loading: false
  })),
  on(ViewerActions.createCommentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.updateComment, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.updateCommentSuccess, (state, { comment }) => ({
    ...state,
    comments: state.comments.map(c => c.id === comment.id ? comment : c),
    loading: false
  })),
  on(ViewerActions.updateCommentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.deleteComment, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.deleteCommentSuccess, (state, { id }) => ({
    ...state, comments: state.comments.filter(c => c.id !== id), loading: false
  })),
  on(ViewerActions.deleteCommentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.resolveComment, (state, { id }) => ({
    ...state,
    comments: state.comments.map(c => c.id === id ? { ...c, resolved: true } : c)
  })),
  on(ViewerActions.reopenComment, (state, { id }) => ({
    ...state,
    comments: state.comments.map(c => c.id === id ? { ...c, resolved: false } : c)
  })),

  on(ViewerActions.loadDrawings, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.loadDrawingsSuccess, (state, { drawings }) => ({
    ...state, drawings, loading: false
  })),
  on(ViewerActions.loadDrawingsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.createDrawing, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.createDrawingSuccess, (state, { drawing }) => ({
    ...state, drawings: [...state.drawings, drawing], loading: false
  })),
  on(ViewerActions.createDrawingFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.deleteDrawing, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.deleteDrawingSuccess, (state, { id }) => ({
    ...state, drawings: state.drawings.filter(d => d.id !== id), loading: false
  })),
  on(ViewerActions.deleteDrawingFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.clearPageDrawings, (state, { pageNumber }) => ({
    ...state, drawings: state.drawings.filter(d => d.pageNumber !== pageNumber)
  })),

  on(ViewerActions.loadSmartResumeData, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.smartResumeDataLoaded, (state, { data }) => ({
    ...state,
    smartResumeData: data,
    showResumeDialog: true,
    loading: false
  })),
  on(ViewerActions.loadSmartResumeDataFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.showResumeDialog, (state) => ({
    ...state, showResumeDialog: true
  })),
  on(ViewerActions.hideResumeDialog, (state) => ({
    ...state, showResumeDialog: false
  })),
  on(ViewerActions.resumeFromPage, (state, { page }) => ({
    ...state,
    currentPage: clampPage(page, state.totalPages),
    showResumeDialog: false
  })),
  on(ViewerActions.startOver, (state) => ({
    ...state, currentPage: 1, showResumeDialog: false
  })),
  on(ViewerActions.startReadingSessionSuccess, (state, { session }) => ({
    ...state, session
  })),

  on(ViewerActions.undo, (state) => ({
    ...state, canUndo: false, canRedo: true
  })),
  on(ViewerActions.redo, (state) => ({
    ...state, canUndo: true, canRedo: false
  })),

  on(ViewerActions.openPrintDialog, (state) => ({
    ...state, printDialogOpen: true
  })),
  on(ViewerActions.closePrintDialog, (state) => ({
    ...state, printDialogOpen: false
  })),

  on(ViewerActions.loadFormFields, (state) => ({
    ...state, loading: true
  })),
  on(ViewerActions.loadFormFieldsSuccess, (state, { fields }) => ({
    ...state, formFields: fields, loading: false
  })),
  on(ViewerActions.loadFormFieldsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),
  on(ViewerActions.updateFormField, (state, { id, value }) => ({
    ...state,
    formFields: state.formFields.map(f =>
      f.id === id ? { ...f, value } : f
    )
  })),

  on(ViewerActions.setScrollPosition, (state, { x, y }) => ({
    ...state, scrollPosition: { x, y }
  })),
  on(ViewerActions.setWindowSize, (state, { width, height }) => ({
    ...state, windowSize: { width, height }
  })),

  on(ViewerActions.clearError, (state) => ({
    ...state, error: null
  }))
);
