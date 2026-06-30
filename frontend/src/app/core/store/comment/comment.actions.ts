import { createAction, props } from '@ngrx/store';

export const loadComments = createAction(
  '[Comment] Load Comments',
  props<{ documentId: string; pageNumber?: number }>()
);
export const loadCommentsSuccess = createAction(
  '[Comment] Load Comments Success',
  props<{ comments: any[] }>()
);
export const loadCommentsFailure = createAction(
  '[Comment] Load Comments Failure',
  props<{ error: string }>()
);

export const createComment = createAction(
  '[Comment] Create Comment',
  props<{ comment: any }>()
);
export const createCommentSuccess = createAction(
  '[Comment] Create Comment Success',
  props<{ comment: any }>()
);
export const createCommentFailure = createAction(
  '[Comment] Create Comment Failure',
  props<{ error: string }>()
);

export const updateComment = createAction(
  '[Comment] Update Comment',
  props<{ comment: any }>()
);
export const updateCommentSuccess = createAction(
  '[Comment] Update Comment Success',
  props<{ comment: any }>()
);
export const updateCommentFailure = createAction(
  '[Comment] Update Comment Failure',
  props<{ error: string }>()
);

export const deleteComment = createAction(
  '[Comment] Delete Comment',
  props<{ commentId: string }>()
);
export const deleteCommentSuccess = createAction(
  '[Comment] Delete Comment Success',
  props<{ commentId: string }>()
);
export const deleteCommentFailure = createAction(
  '[Comment] Delete Comment Failure',
  props<{ error: string }>()
);

export const resolveComment = createAction(
  '[Comment] Resolve Comment',
  props<{ commentId: string }>()
);
export const resolveCommentSuccess = createAction(
  '[Comment] Resolve Comment Success',
  props<{ commentId: string }>()
);
export const resolveCommentFailure = createAction(
  '[Comment] Resolve Comment Failure',
  props<{ error: string }>()
);

export const setSelectedComment = createAction(
  '[Comment] Set Selected Comment',
  props<{ commentId: string | null }>()
);

export const clearComments = createAction('[Comment] Clear Comments');

export const clearCommentError = createAction('[Comment] Clear Error');
