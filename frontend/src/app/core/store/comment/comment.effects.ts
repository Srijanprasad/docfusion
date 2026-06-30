import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { ViewerService } from '../../../modules/reader/services/viewer.service';
import * as CommentActions from './comment.actions';

@Injectable()
export class CommentEffects {
  loadComments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentActions.loadComments),
      switchMap(({ documentId, pageNumber }) =>
        this.viewerService.getComments(documentId, pageNumber).pipe(
          map(comments => CommentActions.loadCommentsSuccess({ comments })),
          catchError(err => of(CommentActions.loadCommentsFailure({
            error: err.error?.message || 'Failed to load comments'
          })))
        )
      )
    )
  );

  createComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentActions.createComment),
      switchMap(({ comment }) =>
        this.viewerService.createComment(comment).pipe(
          map(created => CommentActions.createCommentSuccess({ comment: created })),
          catchError(err => of(CommentActions.createCommentFailure({
            error: err.error?.message || 'Failed to create comment'
          })))
        )
      )
    )
  );

  updateComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentActions.updateComment),
      switchMap(({ comment }) =>
        this.viewerService.updateComment(comment.id, comment).pipe(
          map(updated => CommentActions.updateCommentSuccess({ comment: updated })),
          catchError(err => of(CommentActions.updateCommentFailure({
            error: err.error?.message || 'Failed to update comment'
          })))
        )
      )
    )
  );

  deleteComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentActions.deleteComment),
      switchMap(({ commentId }) =>
        this.viewerService.deleteComment(commentId).pipe(
          map(() => CommentActions.deleteCommentSuccess({ commentId })),
          catchError(err => of(CommentActions.deleteCommentFailure({
            error: err.error?.message || 'Failed to delete comment'
          })))
        )
      )
    )
  );

  resolveComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentActions.resolveComment),
      switchMap(({ commentId }) =>
        this.viewerService.updateComment(commentId, { resolved: true }).pipe(
          map(() => CommentActions.resolveCommentSuccess({ commentId })),
          catchError(err => of(CommentActions.resolveCommentFailure({
            error: err.error?.message || 'Failed to resolve comment'
          })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private viewerService: ViewerService
  ) {}
}
