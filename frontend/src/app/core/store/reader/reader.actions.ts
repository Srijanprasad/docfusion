import { createAction, props } from '@ngrx/store';
import { ReadingSession, ReadingHistory, SmartResumeData } from '../../models/reading.model';

export const openDocument = createAction(
  '[Viewer] Open Document',
  props<{ filePath: string; password?: string }>()
);
export const openDocumentSuccess = createAction(
  '[Viewer] Open Document Success',
  props<{ documentId: string; pageCount: number; metadata: any }>()
);
export const openDocumentFailure = createAction(
  '[Viewer] Open Document Failure',
  props<{ error: string }>()
);

export const closeDocument = createAction('[Viewer] Close Document');

export const setCurrentPage = createAction(
  '[Viewer] Set Current Page',
  props<{ page: number }>()
);

export const navigateToPage = createAction(
  '[Viewer] Navigate To Page',
  props<{ documentId: string; page: number }>()
);
export const navigateBack = createAction('[Viewer] Navigate Back', props<{ documentId: string }>());
export const navigateForward = createAction('[Viewer] Navigate Forward', props<{ documentId: string }>());

export const setZoom = createAction('[Viewer] Set Zoom', props<{ zoom: number }>());
export const zoomIn = createAction('[Viewer] Zoom In');
export const zoomOut = createAction('[Viewer] Zoom Out');
export const zoomToFit = createAction('[Viewer] Zoom To Fit');
export const zoomToWidth = createAction('[Viewer] Zoom To Width');

export const setRotation = createAction('[Viewer] Set Rotation', props<{ rotation: number }>());
export const rotateClockwise = createAction('[Viewer] Rotate Clockwise');
export const rotateCounterClockwise = createAction('[Viewer] Rotate Counter Clockwise');

export const setViewMode = createAction(
  '[Viewer] Set View Mode',
  props<{ mode: 'single' | 'continuous' | 'facing' | 'cover-facing' }>()
);

export const toggleSidebar = createAction('[Viewer] Toggle Sidebar');
export const setSidebarTab = createAction('[Viewer] Set Sidebar Tab', props<{ tab: string }>());
export const setSidebarWidth = createAction('[Viewer] Set Sidebar Width', props<{ width: number }>());

export const setTheme = createAction('[Viewer] Set Theme', props<{ theme: string }>());
export const setReadingMode = createAction('[Viewer] Set Reading Mode', props<{ mode: string }>());

export const loadPageImage = createAction(
  '[Viewer] Load Page Image',
  props<{ filePath: string; pageNumber: number; scale: number }>()
);
export const loadPageImageSuccess = createAction(
  '[Viewer] Load Page Image Success',
  props<{ pageNumber: number; imageUrl: string }>()
);
export const loadPageImageFailure = createAction(
  '[Viewer] Load Page Image Failure',
  props<{ pageNumber: number; error: string }>()
);

export const loadThumbnails = createAction(
  '[Viewer] Load Thumbnails',
  props<{ filePath: string; pageCount: number }>()
);
export const loadThumbnailSuccess = createAction(
  '[Viewer] Load Thumbnail Success',
  props<{ pageNumber: number; thumbnailUrl: string }>()
);
export const loadThumbnailFailure = createAction(
  '[Viewer] Load Thumbnail Failure',
  props<{ pageNumber: number; error: string }>()
);

export const setFullscreen = createAction('[Viewer] Set Fullscreen', props<{ fullscreen: boolean }>());

export const undo = createAction('[Viewer] Undo', props<{ documentId: string }>());
export const redo = createAction('[Viewer] Redo', props<{ documentId: string }>());

export const startReadingSession = createAction(
  '[Viewer] Start Reading Session',
  props<{ documentId: string; pageStart?: number }>()
);
export const startReadingSessionSuccess = createAction(
  '[Viewer] Start Reading Session Success',
  props<{ session: ReadingSession }>()
);
export const startReadingSessionFailure = createAction(
  '[Viewer] Start Reading Session Failure',
  props<{ error: string }>()
);

export const endReadingSession = createAction(
  '[Viewer] End Reading Session',
  props<{ sessionId: string; sessionData: Partial<ReadingSession> }>()
);

export const updateReadingSession = createAction(
  '[Viewer] Update Reading Session',
  props<{ sessionId: string; sessionData: Partial<ReadingSession> }>()
);

export const loadSmartResumeData = createAction(
  '[Viewer] Load Smart Resume Data',
  props<{ documentId: string }>()
);
export const loadSmartResumeDataSuccess = createAction(
  '[Viewer] Load Smart Resume Data Success',
  props<{ resumeData: SmartResumeData }>()
);
export const loadSmartResumeDataFailure = createAction(
  '[Viewer] Load Smart Resume Data Failure',
  props<{ error: string }>()
);

export const resumeFromPage = createAction('[Viewer] Resume From Page', props<{ page: number }>());
export const startOver = createAction('[Viewer] Start Over');
export const hideResumeDialog = createAction('[Viewer] Hide Resume Dialog');

export const setPageLoading = createAction(
  '[Viewer] Set Page Loading',
  props<{ pageNumber: number; loading: boolean }>()
);
