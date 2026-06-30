import { createAction, props } from '@ngrx/store';
import {
  Annotation, Bookmark, Comment, Drawing, FormField, Highlight,
  ReadingSession, SearchMatch, SearchResults, SmartResumeData,
  ViewMode, ReadingMode, SidebarTab, AnnotationTool
} from './reader.state';

export const openDocument = createAction('[Viewer] Open Document', props<{ filePath: string; password?: string }>());
export const openDocumentSuccess = createAction('[Viewer] Open Document Success', props<{ documentId: string; filePath: string; totalPages: number; metadata: any }>());
export const openDocumentFailure = createAction('[Viewer] Open Document Failure', props<{ error: string }>());
export const closeDocument = createAction('[Viewer] Close Document');
export const saveDocument = createAction('[Viewer] Save Document', props<{ filePath?: string; outputPath?: string }>());
export const saveDocumentSuccess = createAction('[Viewer] Save Document Success');
export const saveDocumentFailure = createAction('[Viewer] Save Document Failure', props<{ error: string }>());

export const setCurrentPage = createAction('[Viewer] Set Current Page', props<{ page: number }>());
export const nextPage = createAction('[Viewer] Next Page');
export const previousPage = createAction('[Viewer] Previous Page');
export const firstPage = createAction('[Viewer] First Page');
export const lastPage = createAction('[Viewer] Last Page');
export const goToPage = createAction('[Viewer] Go To Page', props<{ page: number }>());
export const navigateBack = createAction('[Viewer] Navigate Back');
export const navigateForward = createAction('[Viewer] Navigate Forward');
export const navigateToBookmark = createAction('[Viewer] Navigate To Bookmark', props<{ bookmark: Bookmark }>());
export const navigateToAnnotation = createAction('[Viewer] Navigate To Annotation', props<{ annotation: Annotation }>());
export const navigateToSearchResult = createAction('[Viewer] Navigate To Search Result', props<{ match: SearchMatch }>());

export const setZoom = createAction('[Viewer] Set Zoom', props<{ zoom: number }>());
export const zoomIn = createAction('[Viewer] Zoom In');
export const zoomOut = createAction('[Viewer] Zoom Out');
export const zoomToFit = createAction('[Viewer] Zoom To Fit');
export const zoomToWidth = createAction('[Viewer] Zoom To Width');
export const zoomToHeight = createAction('[Viewer] Zoom To Height');
export const zoomToActual = createAction('[Viewer] Zoom To Actual Size');
export const zoomToCustom = createAction('[Viewer] Zoom To Custom', props<{ zoom: number }>());

export const setViewMode = createAction('[Viewer] Set View Mode', props<{ mode: ViewMode }>());
export const setReadingMode = createAction('[Viewer] Set Reading Mode', props<{ mode: ReadingMode }>());
export const setDarkMode = createAction('[Viewer] Set Dark Mode', props<{ enabled: boolean }>());
export const setSepiaMode = createAction('[Viewer] Set Sepia Mode', props<{ enabled: boolean }>());
export const setHighContrast = createAction('[Viewer] Set High Contrast', props<{ enabled: boolean }>());
export const setNightMode = createAction('[Viewer] Set Night Mode', props<{ enabled: boolean }>());
export const setCustomBackground = createAction('[Viewer] Set Custom Background', props<{ color: string }>());
export const setCustomPageColor = createAction('[Viewer] Set Custom Page Color', props<{ color: string }>());

export const toggleSidebar = createAction('[Viewer] Toggle Sidebar');
export const setSidebarOpen = createAction('[Viewer] Set Sidebar Open', props<{ open: boolean }>());
export const setSidebarTab = createAction('[Viewer] Set Sidebar Tab', props<{ tab: SidebarTab }>());
export const setSidebarWidth = createAction('[Viewer] Set Sidebar Width', props<{ width: number }>());

export const toggleFullscreen = createAction('[Viewer] Toggle Fullscreen');
export const setFullscreen = createAction('[Viewer] Set Fullscreen', props<{ fullscreen: boolean }>());
export const rotateClockwise = createAction('[Viewer] Rotate Clockwise');
export const rotateCounterClockwise = createAction('[Viewer] Rotate Counter Clockwise');
export const setRotation = createAction('[Viewer] Set Rotation', props<{ rotation: number }>());

export const renderPage = createAction('[Viewer] Render Page', props<{ filePath: string; pageNumber: number; scale: number }>());
export const renderPageSuccess = createAction('[Viewer] Render Page Success', props<{ pageNumber: number; imageData: string }>());
export const renderPageFailure = createAction('[Viewer] Render Page Failure', props<{ pageNumber: number; error: string }>());
export const loadThumbnails = createAction('[Viewer] Load Thumbnails', props<{ filePath: string; pageCount: number }>());
export const loadThumbnailSuccess = createAction('[Viewer] Load Thumbnail Success', props<{ pageNumber: number; imageData: string }>());
export const loadThumbnailFailure = createAction('[Viewer] Load Thumbnail Failure', props<{ pageNumber: number; error: string }>());
export const loadPageDimensions = createAction('[Viewer] Load Page Dimensions', props<{ filePath: string; pageNumber: number }>());
export const loadPageDimensionsSuccess = createAction('[Viewer] Load Page Dimensions Success', props<{ pageNumber: number; width: number; height: number }>());
export const loadPageDimensionsFailure = createAction('[Viewer] Load Page Dimensions Failure', props<{ pageNumber: number; error: string }>());

export const openSearch = createAction('[Viewer] Open Search');
export const closeSearch = createAction('[Viewer] Close Search');
export const searchDocument = createAction('[Viewer] Search Document', props<{ query: string; caseSensitive?: boolean; wholeWord?: boolean; regex?: boolean }>());
export const searchDocumentSuccess = createAction('[Viewer] Search Document Success', props<{ results: SearchResults }>());
export const searchDocumentFailure = createAction('[Viewer] Search Document Failure', props<{ error: string }>());
export const nextSearchMatch = createAction('[Viewer] Next Search Match');
export const previousSearchMatch = createAction('[Viewer] Previous Search Match');
export const clearSearch = createAction('[Viewer] Clear Search');

export const setActiveTool = createAction('[Viewer] Set Active Tool', props<{ tool: AnnotationTool | null }>());
export const setActiveColor = createAction('[Viewer] Set Active Color', props<{ color: string }>());
export const setActiveOpacity = createAction('[Viewer] Set Active Opacity', props<{ opacity: number }>());
export const setActiveLineWidth = createAction('[Viewer] Set Active Line Width', props<{ width: number }>());
export const setActiveFontSize = createAction('[Viewer] Set Active Font Size', props<{ size: number }>());
export const setActiveFontFamily = createAction('[Viewer] Set Active Font Family', props<{ family: string }>());

export const loadAnnotations = createAction('[Viewer] Load Annotations', props<{ documentId: string }>());
export const loadAnnotationsSuccess = createAction('[Viewer] Load Annotations Success', props<{ annotations: Annotation[] }>());
export const loadAnnotationsFailure = createAction('[Viewer] Load Annotations Failure', props<{ error: string }>());
export const createAnnotation = createAction('[Viewer] Create Annotation', props<{ annotation: Partial<Annotation> }>());
export const createAnnotationSuccess = createAction('[Viewer] Create Annotation Success', props<{ annotation: Annotation }>());
export const createAnnotationFailure = createAction('[Viewer] Create Annotation Failure', props<{ error: string }>());
export const updateAnnotation = createAction('[Viewer] Update Annotation', props<{ id: string; changes: Partial<Annotation> }>());
export const updateAnnotationSuccess = createAction('[Viewer] Update Annotation Success', props<{ annotation: Annotation }>());
export const updateAnnotationFailure = createAction('[Viewer] Update Annotation Failure', props<{ error: string }>());
export const deleteAnnotation = createAction('[Viewer] Delete Annotation', props<{ id: string }>());
export const deleteAnnotationSuccess = createAction('[Viewer] Delete Annotation Success', props<{ id: string }>());
export const deleteAnnotationFailure = createAction('[Viewer] Delete Annotation Failure', props<{ error: string }>());
export const selectAnnotation = createAction('[Viewer] Select Annotation', props<{ annotation: Annotation | null }>());
export const duplicateAnnotation = createAction('[Viewer] Duplicate Annotation', props<{ id: string }>());
export const lockAnnotation = createAction('[Viewer] Lock Annotation', props<{ id: string }>());
export const unlockAnnotation = createAction('[Viewer] Unlock Annotation', props<{ id: string }>());

export const loadHighlights = createAction('[Viewer] Load Highlights', props<{ documentId: string }>());
export const loadHighlightsSuccess = createAction('[Viewer] Load Highlights Success', props<{ highlights: Highlight[] }>());
export const loadHighlightsFailure = createAction('[Viewer] Load Highlights Failure', props<{ error: string }>());
export const createHighlight = createAction('[Viewer] Create Highlight', props<{ highlight: Partial<Highlight> }>());
export const createHighlightSuccess = createAction('[Viewer] Create Highlight Success', props<{ highlight: Highlight }>());
export const createHighlightFailure = createAction('[Viewer] Create Highlight Failure', props<{ error: string }>());
export const updateHighlight = createAction('[Viewer] Update Highlight', props<{ id: string; changes: Partial<Highlight> }>());
export const updateHighlightSuccess = createAction('[Viewer] Update Highlight Success', props<{ highlight: Highlight }>());
export const updateHighlightFailure = createAction('[Viewer] Update Highlight Failure', props<{ error: string }>());
export const deleteHighlight = createAction('[Viewer] Delete Highlight', props<{ id: string }>());
export const deleteHighlightSuccess = createAction('[Viewer] Delete Highlight Success', props<{ id: string }>());
export const deleteHighlightFailure = createAction('[Viewer] Delete Highlight Failure', props<{ error: string }>());
export const mergeHighlights = createAction('[Viewer] Merge Highlights', props<{ ids: string[] }>());
export const splitHighlight = createAction('[Viewer] Split Highlight', props<{ id: string; position: number }>());

export const loadBookmarks = createAction('[Viewer] Load Bookmarks', props<{ documentId: string }>());
export const loadBookmarksSuccess = createAction('[Viewer] Load Bookmarks Success', props<{ bookmarks: Bookmark[] }>());
export const loadBookmarksFailure = createAction('[Viewer] Load Bookmarks Failure', props<{ error: string }>());
export const createBookmark = createAction('[Viewer] Create Bookmark', props<{ bookmark: Partial<Bookmark> }>());
export const createBookmarkSuccess = createAction('[Viewer] Create Bookmark Success', props<{ bookmark: Bookmark }>());
export const createBookmarkFailure = createAction('[Viewer] Create Bookmark Failure', props<{ error: string }>());
export const updateBookmark = createAction('[Viewer] Update Bookmark', props<{ id: string; changes: Partial<Bookmark> }>());
export const updateBookmarkSuccess = createAction('[Viewer] Update Bookmark Success', props<{ bookmark: Bookmark }>());
export const updateBookmarkFailure = createAction('[Viewer] Update Bookmark Failure', props<{ error: string }>());
export const deleteBookmark = createAction('[Viewer] Delete Bookmark', props<{ id: string }>());
export const deleteBookmarkSuccess = createAction('[Viewer] Delete Bookmark Success', props<{ id: string }>());
export const deleteBookmarkFailure = createAction('[Viewer] Delete Bookmark Failure', props<{ error: string }>());
export const toggleFavoriteBookmark = createAction('[Viewer] Toggle Favorite Bookmark', props<{ id: string }>());
export const reorderBookmarks = createAction('[Viewer] Reorder Bookmarks', props<{ ids: string[] }>());

export const loadComments = createAction('[Viewer] Load Comments', props<{ documentId: string }>());
export const loadCommentsSuccess = createAction('[Viewer] Load Comments Success', props<{ comments: Comment[] }>());
export const loadCommentsFailure = createAction('[Viewer] Load Comments Failure', props<{ error: string }>());
export const createComment = createAction('[Viewer] Create Comment', props<{ comment: Partial<Comment> }>());
export const createCommentSuccess = createAction('[Viewer] Create Comment Success', props<{ comment: Comment }>());
export const createCommentFailure = createAction('[Viewer] Create Comment Failure', props<{ error: string }>());
export const updateComment = createAction('[Viewer] Update Comment', props<{ id: string; changes: Partial<Comment> }>());
export const updateCommentSuccess = createAction('[Viewer] Update Comment Success', props<{ comment: Comment }>());
export const updateCommentFailure = createAction('[Viewer] Update Comment Failure', props<{ error: string }>());
export const deleteComment = createAction('[Viewer] Delete Comment', props<{ id: string }>());
export const deleteCommentSuccess = createAction('[Viewer] Delete Comment Success', props<{ id: string }>());
export const deleteCommentFailure = createAction('[Viewer] Delete Comment Failure', props<{ error: string }>());
export const resolveComment = createAction('[Viewer] Resolve Comment', props<{ id: string }>());
export const reopenComment = createAction('[Viewer] Reopen Comment', props<{ id: string }>());

export const loadDrawings = createAction('[Viewer] Load Drawings', props<{ documentId: string }>());
export const loadDrawingsSuccess = createAction('[Viewer] Load Drawings Success', props<{ drawings: Drawing[] }>());
export const loadDrawingsFailure = createAction('[Viewer] Load Drawings Failure', props<{ error: string }>());
export const createDrawing = createAction('[Viewer] Create Drawing', props<{ drawing: Partial<Drawing> }>());
export const createDrawingSuccess = createAction('[Viewer] Create Drawing Success', props<{ drawing: Drawing }>());
export const createDrawingFailure = createAction('[Viewer] Create Drawing Failure', props<{ error: string }>());
export const deleteDrawing = createAction('[Viewer] Delete Drawing', props<{ id: string }>());
export const deleteDrawingSuccess = createAction('[Viewer] Delete Drawing Success', props<{ id: string }>());
export const deleteDrawingFailure = createAction('[Viewer] Delete Drawing Failure', props<{ error: string }>());
export const clearPageDrawings = createAction('[Viewer] Clear Page Drawings', props<{ pageNumber: number }>());
export const undoDrawing = createAction('[Viewer] Undo Drawing');
export const redoDrawing = createAction('[Viewer] Redo Drawing');

export const loadSmartResumeData = createAction('[Viewer] Load Smart Resume Data', props<{ documentId: string }>());
export const smartResumeDataLoaded = createAction('[Viewer] Smart Resume Data Loaded', props<{ data: SmartResumeData }>());
export const loadSmartResumeDataFailure = createAction('[Viewer] Load Smart Resume Data Failure', props<{ error: string }>());
export const showResumeDialog = createAction('[Viewer] Show Resume Dialog');
export const hideResumeDialog = createAction('[Viewer] Hide Resume Dialog');
export const resumeFromPage = createAction('[Viewer] Resume From Page', props<{ page: number }>());
export const startOver = createAction('[Viewer] Start Over');
export const startReadingSession = createAction('[Viewer] Start Reading Session', props<{ documentId: string; pageStart: number }>());
export const startReadingSessionSuccess = createAction('[Viewer] Start Reading Session Success', props<{ session: ReadingSession }>());
export const startReadingSessionFailure = createAction('[Viewer] Start Reading Session Failure', props<{ error: string }>());
export const endReadingSession = createAction('[Viewer] End Reading Session');

export const undo = createAction('[Viewer] Undo');
export const redo = createAction('[Viewer] Redo');

export const openPrintDialog = createAction('[Viewer] Open Print Dialog');
export const closePrintDialog = createAction('[Viewer] Close Print Dialog');
export const printDocument = createAction('[Viewer] Print Document', props<{ config: any }>());

export const loadFormFields = createAction('[Viewer] Load Form Fields', props<{ documentId: string }>());
export const loadFormFieldsSuccess = createAction('[Viewer] Load Form Fields Success', props<{ fields: FormField[] }>());
export const loadFormFieldsFailure = createAction('[Viewer] Load Form Fields Failure', props<{ error: string }>());
export const updateFormField = createAction('[Viewer] Update Form Field', props<{ id: string; value: string }>());
export const saveFormData = createAction('[Viewer] Save Form Data');
export const resetForm = createAction('[Viewer] Reset Form');
export const flattenForm = createAction('[Viewer] Flatten Form');

export const setScrollPosition = createAction('[Viewer] Set Scroll Position', props<{ x: number; y: number }>());
export const setWindowSize = createAction('[Viewer] Set Window Size', props<{ width: number; height: number }>());

export const clearError = createAction('[Viewer] Clear Error');
