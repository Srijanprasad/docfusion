import { createAction, props } from '@ngrx/store';
import { Document, DocumentQueryParams, PageResponse } from '../../models/document.model';

export const loadDocuments = createAction(
  '[Document] Load Documents',
  props<{ params?: DocumentQueryParams }>()
);
export const loadDocumentsSuccess = createAction(
  '[Document] Load Documents Success',
  props<{ response: PageResponse<Document> }>()
);
export const loadDocumentsFailure = createAction(
  '[Document] Load Documents Failure',
  props<{ error: string }>()
);
export const loadDocument = createAction('[Document] Load Document', props<{ id: string }>());
export const loadDocumentSuccess = createAction('[Document] Load Document Success', props<{ document: Document }>());
export const loadDocumentFailure = createAction('[Document] Load Document Failure', props<{ error: string }>());
export const uploadDocument = createAction('[Document] Upload Document', props<{ file: File; tags?: string[] }>());
export const uploadDocumentSuccess = createAction('[Document] Upload Document Success', props<{ document: Document }>());
export const uploadDocumentFailure = createAction('[Document] Upload Document Failure', props<{ error: string }>());
export const deleteDocument = createAction('[Document] Delete Document', props<{ id: string }>());
export const deleteDocumentSuccess = createAction('[Document] Delete Document Success', props<{ id: string }>());
export const toggleFavorite = createAction('[Document] Toggle Favorite', props<{ id: string }>());
export const toggleFavoriteSuccess = createAction('[Document] Toggle Favorite Success', props<{ document: Document }>());
export const clearDocumentError = createAction('[Document] Clear Error');
