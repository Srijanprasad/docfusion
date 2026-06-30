import { createReducer, on } from '@ngrx/store';
import * as CommentActions from './comment.actions';

export interface CommentState {
  comments: any[];
  selectedCommentId: string | null;
  loading: boolean;
  error: string | null;
}

export const initialState: CommentState = {
  comments: [],
  selectedCommentId: null,
  loading: false,
  error: null
};

export const commentReducer = createReducer(
  initialState,

  on(CommentActions.loadComments, (state) => ({
    ...state, loading: true, error: null
  })),
  on(CommentActions.loadCommentsSuccess, (state, { comments }) => ({
    ...state, comments, loading: false, error: null
  })),
  on(CommentActions.loadCommentsFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(CommentActions.createComment, (state) => ({
    ...state, loading: true, error: null
  })),
  on(CommentActions.createCommentSuccess, (state, { comment }) => ({
    ...state,
    comments: [...state.comments, comment],
    loading: false,
    error: null
  })),
  on(CommentActions.createCommentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(CommentActions.updateComment, (state) => ({
    ...state, loading: true, error: null
  })),
  on(CommentActions.updateCommentSuccess, (state, { comment }) => ({
    ...state,
    comments: state.comments.map(c => c.id === comment.id ? comment : c),
    loading: false,
    error: null
  })),
  on(CommentActions.updateCommentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(CommentActions.deleteComment, (state) => ({
    ...state, loading: true, error: null
  })),
  on(CommentActions.deleteCommentSuccess, (state, { commentId }) => ({
    ...state,
    comments: state.comments.filter(c => c.id !== commentId),
    selectedCommentId: state.selectedCommentId === commentId
      ? null : state.selectedCommentId,
    loading: false,
    error: null
  })),
  on(CommentActions.deleteCommentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(CommentActions.resolveComment, (state) => ({
    ...state, loading: true, error: null
  })),
  on(CommentActions.resolveCommentSuccess, (state, { commentId }) => ({
    ...state,
    comments: state.comments.map(c =>
      c.id === commentId ? { ...c, resolved: true } : c
    ),
    loading: false,
    error: null
  })),
  on(CommentActions.resolveCommentFailure, (state, { error }) => ({
    ...state, loading: false, error
  })),

  on(CommentActions.setSelectedComment, (state, { commentId }) => ({
    ...state, selectedCommentId: commentId
  })),

  on(CommentActions.clearCommentError, (state) => ({
    ...state, error: null
  })),

  on(CommentActions.clearComments, () => initialState)
);
