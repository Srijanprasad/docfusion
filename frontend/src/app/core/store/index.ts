import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { environment } from '../../../environments/environment';
import { authReducer, AuthState } from './auth/auth.reducer';
import { documentReducer, DocumentState } from './document/document.reducer';
import { readerReducer } from './reader/reader.reducer';
import { ReaderState } from './reader/reader.state';
import { syncReducer, SyncState } from './sync/sync.reducer';
import { pluginReducer, PluginState } from './plugin/plugin.reducer';
import { annotationReducer, AnnotationState } from './annotation/annotation.reducer';
import { highlightReducer, HighlightState } from './highlight/highlight.reducer';
import { commentReducer, CommentState } from './comment/comment.reducer';
import { bookmarkReducer, BookmarkState } from './bookmark/bookmark.reducer';

export interface AppState {
  auth: AuthState;
  documents: DocumentState;
  reader: ReaderState;
  sync: SyncState;
  plugin: PluginState;
  annotation: AnnotationState;
  highlight: HighlightState;
  comment: CommentState;
  bookmark: BookmarkState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  documents: documentReducer,
  reader: readerReducer,
  sync: syncReducer,
  plugin: pluginReducer,
  annotation: annotationReducer,
  highlight: highlightReducer,
  comment: commentReducer,
  bookmark: bookmarkReducer
};

export const metaReducers: MetaReducer<AppState>[] = environment.production ? [] : [];

export { login, loginSuccess, loginFailure, register, registerSuccess, registerFailure, logout, refreshToken, refreshTokenSuccess, refreshTokenFailure, loadUser, loadUserSuccess, loadUserFailure } from './auth/auth.actions';
export { AuthState, authReducer } from './auth/auth.reducer';
export { selectAuthState, selectUser, selectAccessToken, selectRefreshToken, selectAuthLoading, selectAuthError, selectIsAuthenticated, selectInitialized, selectUserRoles, selectHasRole, selectIsAdmin } from './auth/auth.selectors';
export { AuthEffects } from './auth/auth.effects';

export { loadDocuments, loadDocumentsSuccess, loadDocumentsFailure, loadDocument, loadDocumentSuccess, uploadDocument, uploadDocumentSuccess, uploadDocumentFailure, deleteDocument, deleteDocumentSuccess, clearDocumentError } from './document/document.actions';
export { DocumentState, documentReducer } from './document/document.reducer';
export { selectDocumentState, selectDocuments, selectCurrentDocument, selectDocumentLoading, selectDocumentUploading, selectDocumentError, selectDocumentTotal, selectFavoriteDocuments, selectRecentDocuments } from './document/document.selectors';
export { DocumentEffects } from './document/document.effects';

export {
  openDocument, openDocumentSuccess, openDocumentFailure,
  closeDocument, saveDocument, saveDocumentSuccess, saveDocumentFailure,
  setCurrentPage, nextPage, previousPage, firstPage, lastPage, goToPage,
  navigateBack, navigateForward,
  navigateToBookmark, navigateToAnnotation, navigateToSearchResult,
  setZoom, zoomIn, zoomOut, zoomToFit, zoomToWidth, zoomToHeight, zoomToActual, zoomToCustom,
  setViewMode, setReadingMode,
  setDarkMode, setSepiaMode, setHighContrast, setNightMode,
  setCustomBackground, setCustomPageColor,
  toggleSidebar, setSidebarOpen, setSidebarTab, setSidebarWidth,
  toggleFullscreen, setFullscreen,
  rotateClockwise, rotateCounterClockwise, setRotation,
  renderPage, renderPageSuccess, renderPageFailure,
  loadThumbnails, loadThumbnailSuccess, loadThumbnailFailure,
  loadPageDimensions, loadPageDimensionsSuccess, loadPageDimensionsFailure,
  openSearch, closeSearch, searchDocument, searchDocumentSuccess, searchDocumentFailure,
  nextSearchMatch, previousSearchMatch, clearSearch,
  setActiveTool, setActiveColor, setActiveOpacity, setActiveLineWidth, setActiveFontSize, setActiveFontFamily,
  loadAnnotations, loadAnnotationsSuccess, loadAnnotationsFailure,
  createAnnotation, createAnnotationSuccess, createAnnotationFailure,
  updateAnnotation, updateAnnotationSuccess, updateAnnotationFailure,
  deleteAnnotation, deleteAnnotationSuccess, deleteAnnotationFailure,
  selectAnnotation, duplicateAnnotation, lockAnnotation, unlockAnnotation,
  loadHighlights, loadHighlightsSuccess, loadHighlightsFailure,
  createHighlight, createHighlightSuccess, createHighlightFailure,
  updateHighlight, updateHighlightSuccess, updateHighlightFailure,
  deleteHighlight, deleteHighlightSuccess, deleteHighlightFailure,
  mergeHighlights, splitHighlight,
  loadBookmarks, loadBookmarksSuccess, loadBookmarksFailure,
  createBookmark, createBookmarkSuccess, createBookmarkFailure,
  updateBookmark, updateBookmarkSuccess, updateBookmarkFailure,
  deleteBookmark, deleteBookmarkSuccess, deleteBookmarkFailure,
  toggleFavoriteBookmark, reorderBookmarks,
  loadComments, loadCommentsSuccess, loadCommentsFailure,
  createComment, createCommentSuccess, createCommentFailure,
  updateComment, updateCommentSuccess, updateCommentFailure,
  deleteComment, deleteCommentSuccess, deleteCommentFailure,
  resolveComment, reopenComment,
  loadDrawings, loadDrawingsSuccess, loadDrawingsFailure,
  createDrawing, createDrawingSuccess, createDrawingFailure,
  deleteDrawing, deleteDrawingSuccess, deleteDrawingFailure,
  clearPageDrawings, undoDrawing, redoDrawing,
  loadSmartResumeData, smartResumeDataLoaded, loadSmartResumeDataFailure,
  showResumeDialog, hideResumeDialog, resumeFromPage, startOver,
  startReadingSession, startReadingSessionSuccess, startReadingSessionFailure,
  endReadingSession,
  undo, redo,
  openPrintDialog, closePrintDialog, printDocument,
  loadFormFields, loadFormFieldsSuccess, loadFormFieldsFailure,
  updateFormField, saveFormData, resetForm, flattenForm,
  setScrollPosition, setWindowSize,
  clearError
} from './reader/reader.actions';
export {
  ReaderState, initialReaderState,
  ViewMode, ReadingMode, SidebarTab, AnnotationTool,
  SearchResults, SearchMatch,
  ReadingSession, SmartResumeData,
  Annotation, Highlight, Bookmark, Comment, Drawing, FormField
} from './reader/reader.state';
export { readerReducer } from './reader/reader.reducer';
export {
  selectReaderState,
  selectDocumentId, selectFilePath, selectFileName, selectTotalPages,
  selectCurrentPage, selectZoom, selectRotation, selectViewMode, selectReadingMode,
  selectSidebarOpen, selectSidebarTab, selectSidebarWidth,
  selectFullscreen, selectDarkMode, selectSepiaMode, selectHighContrast, selectNightMode,
  selectCustomBackground, selectCustomPageColor,
  selectPageImages, selectThumbnails, selectPageDimensions, selectLoadingPages,
  selectSearchQuery, selectSearchResults, selectSearchOpen, selectSearchCurrentMatch, selectSearchTotalResults,
  selectActiveTool, selectActiveColor, selectActiveOpacity, selectActiveLineWidth, selectActiveFontSize, selectActiveFontFamily,
  selectAnnotations, selectCurrentPageAnnotations, selectSelectedAnnotation,
  selectHighlights, selectCurrentPageHighlights,
  selectBookmarks, selectComments, selectDrawings,
  selectCanZoomIn, selectCanZoomOut, selectCanUndo, selectCanRedo,
  selectReadingProgress, selectPageRange,
  selectSmartResumeData, selectShowResumeDialog, selectLoading, selectError,
  selectFormFields, selectPrintDialogOpen, selectScrollPosition, selectWindowSize,
  selectPageImage, selectThumbnail, selectIsPageLoading, selectPageDimension,
  selectHasAnnotations, selectHasHighlights, selectHasBookmarks,
  selectAnnotatedPages, selectHighlightedPages,
  selectAnnotationsByPage, selectHighlightsByPage, selectBookmarksByPage,
  selectDrawingsByPage, selectCommentsByPage, selectFormFieldsByPage,
  selectSearchMatchAt, selectCurrentSearchMatch, selectFavoriteBookmarks,
  selectSession, selectPageCount
} from './reader/reader.selectors';
export { ReaderEffects } from './reader/reader.effects';

export { SyncActions } from './sync/sync.actions';
export { syncReducer } from './sync/sync.reducer';
export { SyncState } from './sync/sync.model';
export { selectSyncState, selectSyncOnline, selectSyncSyncing, selectPendingCount, selectLastSyncAt, selectSyncItems, selectConflicts, selectSyncError } from './sync/sync.selectors';

export { PluginActions } from './plugin/plugin.actions';
export { pluginReducer } from './plugin/plugin.reducer';
export { PluginState } from './plugin/plugin.model';
export { selectPluginState, selectAllPlugins, selectEnabledPlugins } from './plugin/plugin.selectors';


