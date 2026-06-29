import { createSelector, createFeatureSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectUser = createSelector(selectAuthState, state => state.user);
export const selectIsAuthenticated = createSelector(selectAuthState, state => !!state.accessToken);
export const selectAuthLoading = createSelector(selectAuthState, state => state.loading);
export const selectAuthError = createSelector(selectAuthState, state => state.error);
export const selectAccessToken = createSelector(selectAuthState, state => state.accessToken);
export const selectRefreshToken = createSelector(selectAuthState, state => state.refreshToken);
export const selectInitialized = createSelector(selectAuthState, state => state.initialized);

export const selectUserRoles = createSelector(selectUser, user => user?.roles || []);
export const selectHasRole = (role: string) => createSelector(
  selectUserRoles,
  roles => roles.includes(role)
);
export const selectIsAdmin = createSelector(selectUserRoles, roles =>
  roles.some(r => r === 'ROLE_ADMIN' || r === 'ROLE_SUPER_ADMIN')
);
