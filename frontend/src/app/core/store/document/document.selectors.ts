import { createSelector, createFeatureSelector } from '@ngrx/store';
import { DocumentState } from './document.reducer';

export const selectDocumentState = createFeatureSelector<DocumentState>('documents');

export const selectDocuments = createSelector(selectDocumentState, state => state.documents);
export const selectCurrentDocument = createSelector(selectDocumentState, state => state.currentDocument);
export const selectDocumentLoading = createSelector(selectDocumentState, state => state.loading);
export const selectDocumentUploading = createSelector(selectDocumentState, state => state.uploading);
export const selectDocumentError = createSelector(selectDocumentState, state => state.error);
export const selectDocumentTotal = createSelector(selectDocumentState, state => state.totalElements);

export const selectFavoriteDocuments = createSelector(selectDocuments, docs =>
  docs.filter(d => d.favorite)
);
export const selectRecentDocuments = createSelector(selectDocuments, docs =>
  [...docs].sort((a, b) => new Date(b.lastReadAt || b.createdAt).getTime() - new Date(a.lastReadAt || a.createdAt).getTime()).slice(0, 10)
);
