import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CommentState } from './comment.reducer';

export const selectCommentState = createFeatureSelector<CommentState>('comment');

export const selectAllComments = createSelector(
  selectCommentState,
  s => s.comments
);

export const selectCommentsByDocument = (documentId: string) =>
  createSelector(selectAllComments, comments =>
    comments.filter(c => c.documentId === documentId)
  );

export const selectCommentsByPage = (pageNumber: number) =>
  createSelector(selectAllComments, comments =>
    comments.filter(c => c.pageNumber === pageNumber)
  );

export const selectSelectedComment = createSelector(
  selectCommentState,
  s => s.selectedCommentId
    ? s.comments.find(c => c.id === s.selectedCommentId) || null
    : null
);

export const selectCommentLoading = createSelector(
  selectCommentState,
  s => s.loading
);

export const selectCommentError = createSelector(
  selectCommentState,
  s => s.error
);

export const selectSelectedCommentId = createSelector(
  selectCommentState,
  s => s.selectedCommentId
);
