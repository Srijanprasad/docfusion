import { createReducer, on } from '@ngrx/store';
import { Document } from '../../models/document.model';
import * as DocumentActions from './document.actions';

export interface DocumentState {
  documents: Document[];
  currentDocument: Document | null;
  totalElements: number;
  totalPages: number;
  loading: boolean;
  uploading: boolean;
  error: string | null;
}

export const initialState: DocumentState = {
  documents: [],
  currentDocument: null,
  totalElements: 0,
  totalPages: 0,
  loading: false,
  uploading: false,
  error: null
};

export const documentReducer = createReducer(
  initialState,
  on(DocumentActions.loadDocuments, (state) => ({ ...state, loading: true, error: null })),
  on(DocumentActions.loadDocumentsSuccess, (state, { response }) => ({
    ...state,
    documents: response.content,
    totalElements: response.totalElements,
    totalPages: response.totalPages,
    loading: false
  })),
  on(DocumentActions.loadDocumentsFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(DocumentActions.loadDocument, (state) => ({ ...state, loading: true })),
  on(DocumentActions.loadDocumentSuccess, (state, { document }) => ({
    ...state,
    currentDocument: document,
    loading: false
  })),
  on(DocumentActions.uploadDocument, (state) => ({ ...state, uploading: true })),
  on(DocumentActions.uploadDocumentSuccess, (state, { document }) => ({
    ...state,
    documents: [document, ...state.documents],
    uploading: false
  })),
  on(DocumentActions.uploadDocumentFailure, (state) => ({ ...state, uploading: false })),
  on(DocumentActions.deleteDocumentSuccess, (state, { id }) => ({
    ...state,
    documents: state.documents.filter(d => d.id !== id)
  })),
  on(DocumentActions.clearDocumentError, (state) => ({ ...state, error: null }))
);
