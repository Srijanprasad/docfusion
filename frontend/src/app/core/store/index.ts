import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { environment } from '../../../environments/environment';
import { authReducer, AuthState } from './auth/auth.reducer';
import { documentReducer, DocumentState } from './document/document.reducer';
import { readerReducer, ReaderState } from './reader/reader.reducer';
import { syncReducer, SyncState } from './sync/sync.reducer';
import { pluginReducer, PluginState } from './plugin/plugin.reducer';

export interface AppState {
  auth: AuthState;
  documents: DocumentState;
  reader: ReaderState;
  sync: SyncState;
  plugin: PluginState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  documents: documentReducer,
  reader: readerReducer,
  sync: syncReducer,
  plugin: pluginReducer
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

export { openDocument, openDocumentSuccess, openDocumentFailure, closeDocument, setCurrentPage, navigateToPage, navigateBack, navigateForward, setZoom, zoomIn, zoomOut, zoomToFit, zoomToWidth, setRotation, rotateClockwise, rotateCounterClockwise, setViewMode, toggleSidebar, setSidebarTab, setSidebarWidth, setTheme, setReadingMode, loadPageImage, loadPageImageSuccess, loadPageImageFailure, loadThumbnails, loadThumbnailSuccess, loadThumbnailFailure, setFullscreen, undo, redo, startReadingSession, startReadingSessionSuccess, startReadingSessionFailure, endReadingSession, updateReadingSession, loadSmartResumeData, loadSmartResumeDataSuccess, loadSmartResumeDataFailure, resumeFromPage, startOver, hideResumeDialog, setPageLoading } from './reader/reader.actions';
export { ReaderState, readerReducer } from './reader/reader.reducer';
export { selectReaderState, selectDocumentId, selectFilePath, selectCurrentPage, selectTotalPages, selectZoom, selectRotation, selectViewMode, selectTheme, selectReadingMode, selectSidebarOpen, selectSidebarTab, selectSidebarWidth, selectFullscreen, selectSession, selectSmartResumeData, selectShowResumeDialog, selectPageImages, selectThumbnails, selectLoadingPages, selectReaderLoading, selectReaderError, selectPageImage, selectThumbnail, selectIsPageLoading, selectReadingProgress, selectCanZoomIn, selectCanZoomOut, selectPageRange } from './reader/reader.selectors';
export { ReaderEffects } from './reader/reader.effects';

export { SyncActions } from './sync/sync.actions';
export { syncReducer } from './sync/sync.reducer';
export { SyncState } from './sync/sync.model';
export { selectSyncState, selectSyncOnline, selectSyncSyncing, selectPendingCount, selectLastSyncAt, selectSyncItems, selectConflicts, selectSyncError } from './sync/sync.selectors';

export { PluginActions } from './plugin/plugin.actions';
export { pluginReducer } from './plugin/plugin.reducer';
export { PluginState } from './plugin/plugin.model';
export { selectPluginState, selectAllPlugins, selectEnabledPlugins, selectLoading, selectError } from './plugin/plugin.selectors';
