import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { DocumentService } from '../../services/document.service';
import { NotificationService } from '../../services/notification.service';
import * as DocumentActions from './document.actions';

@Injectable()
export class DocumentEffects {
  loadDocuments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentActions.loadDocuments),
      switchMap(({ params }) =>
        this.documentService.getDocuments(params).pipe(
          map(response => DocumentActions.loadDocumentsSuccess({ response })),
          catchError(error => of(DocumentActions.loadDocumentsFailure({
            error: error.error?.message || 'Failed to load documents'
          })))
        )
      )
    )
  );

  loadDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentActions.loadDocument),
      switchMap(({ id }) =>
        this.documentService.getDocument(id).pipe(
          map(document => DocumentActions.loadDocumentSuccess({ document })),
          catchError(error => of(DocumentActions.loadDocumentFailure({
            error: error.error?.message || 'Failed to load document'
          })))
        )
      )
    )
  );

  uploadDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentActions.uploadDocument),
      switchMap(({ file, tags }) =>
        this.documentService.uploadDocument(file, tags).pipe(
          map(document => DocumentActions.uploadDocumentSuccess({ document })),
          catchError(error => of(DocumentActions.uploadDocumentFailure({
            error: error.error?.message || 'Failed to upload document'
          })))
        )
      )
    )
  );

  deleteDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DocumentActions.deleteDocument),
      switchMap(({ id }) =>
        this.documentService.deleteDocument(id).pipe(
          map(() => DocumentActions.deleteDocumentSuccess({ id })),
          catchError(error => of(DocumentActions.loadDocumentsFailure({
            error: error.error?.message || 'Failed to delete document'
          })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private documentService: DocumentService,
    private notificationService: NotificationService
  ) {}
}
