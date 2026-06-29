import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import * as AuthActions from './auth.actions';

@Injectable()
export class AuthEffects {
  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ username, password }) =>
        this.authService.login({ username, password }).pipe(
          map(response => AuthActions.loginSuccess({
            user: {
              id: response.userId,
              username: response.username,
              email: response.email,
              displayName: response.displayName,
              roles: response.roles
            },
            accessToken: response.accessToken,
            refreshToken: response.refreshToken
          })),
          catchError(error => of(AuthActions.loginFailure({
            error: error.error?.message || 'Login failed'
          })))
        )
      )
    )
  );

  loginSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginSuccess),
      tap(() => {
        this.notificationService.showSuccess('Successfully logged in');
        this.router.navigate(['/dashboard']);
      })
    ), { dispatch: false }
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      switchMap(({ username, email, password, displayName }) =>
        this.authService.register({ username, email, password, displayName }).pipe(
          map(response => AuthActions.registerSuccess({
            user: {
              id: response.userId,
              username: response.username,
              email: response.email,
              displayName: response.displayName,
              roles: response.roles
            },
            accessToken: response.accessToken
          })),
          catchError(error => of(AuthActions.registerFailure({
            error: error.error?.message || 'Registration failed'
          })))
        )
      )
    )
  );

  registerSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.registerSuccess),
      tap(() => {
        this.notificationService.showSuccess('Account created successfully');
        this.router.navigate(['/dashboard']);
      })
    ), { dispatch: false }
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      tap(() => {
        this.authService.logout();
        this.router.navigate(['/auth/login']);
      })
    ), { dispatch: false }
  );

  constructor(
    private actions$: Actions,
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}
}
