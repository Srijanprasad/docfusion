import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { tap, catchError, map, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';
import { AuthCredentials, AuthResponse } from '../models/auth.model';
import { ElectronService } from './electron.service';
import { LoggerService } from './logger.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiBaseUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private accessTokenSubject = new BehaviorSubject<string | null>(null);

  currentUser$ = this.currentUserSubject.asObservable();
  accessToken$ = this.accessTokenSubject.asObservable();

  constructor(
    private http: HttpClient,
    private electronService: ElectronService,
    private logger: LoggerService
  ) {
    this.loadStoredAuth();
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get accessToken(): string | null {
    return this.accessTokenSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.accessTokenSubject.value;
  }

  login(credentials: AuthCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => this.handleAuthResponse(response)),
      catchError(error => {
        this.logger.error('Login failed', error);
        return throwError(() => error);
      })
    );
  }

  register(data: { username: string; email: string; password: string; displayName?: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap(response => this.handleAuthResponse(response)),
      catchError(error => {
        this.logger.error('Registration failed', error);
        return throwError(() => error);
      })
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, null, {
      headers: { Authorization: `Bearer ${refreshToken}` }
    }).pipe(
      tap(response => this.handleAuthResponse(response)),
      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    this.currentUserSubject.next(null);
    this.accessTokenSubject.next(null);
    this.clearStoredAuth();
    this.logger.info('User logged out');
  }

  getProfile(userId: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/profile/${userId}`);
  }

  private handleAuthResponse(response: AuthResponse): void {
    const user: User = {
      id: response.userId,
      username: response.username,
      email: response.email,
      displayName: response.displayName,
      roles: response.roles
    };
    this.currentUserSubject.next(user);
    this.accessTokenSubject.next(response.accessToken);
    this.storeAuth(response);
    this.logger.info(`User authenticated: ${user.username}`);
  }

  private storeAuth(response: AuthResponse): void {
    if (environment.electron && this.electronService.isElectron) {
      this.electronService.store.set('accessToken', response.accessToken);
      this.electronService.store.set('refreshToken', response.refreshToken);
      this.electronService.store.set('currentUser', {
        userId: response.userId,
        username: response.username,
        email: response.email,
        displayName: response.displayName,
        roles: response.roles
      });
    } else {
      localStorage.setItem('df_access_token', response.accessToken);
      localStorage.setItem('df_refresh_token', response.refreshToken);
      localStorage.setItem('df_user', JSON.stringify({
        userId: response.userId,
        username: response.username,
        email: response.email,
        displayName: response.displayName,
        roles: response.roles
      }));
    }
  }

  private loadStoredAuth(): void {
    try {
      let accessToken: string | null = null;
      let userData: any = null;

      if (environment.electron && this.electronService.isElectron) {
        accessToken = this.electronService.store.get('accessToken') as string;
        userData = this.electronService.store.get('currentUser');
      } else {
        accessToken = localStorage.getItem('df_access_token');
        const userStr = localStorage.getItem('df_user');
        userData = userStr ? JSON.parse(userStr) : null;
      }

      if (accessToken && userData) {
        this.accessTokenSubject.next(accessToken);
        this.currentUserSubject.next({
          id: userData.userId,
          username: userData.username,
          email: userData.email || '',
          displayName: userData.displayName,
          roles: userData.roles || []
        });
      }
    } catch (error) {
      this.logger.error('Failed to load stored auth', error);
      this.clearStoredAuth();
    }
  }

  private getRefreshToken(): string | null {
    if (environment.electron && this.electronService.isElectron) {
      return this.electronService.store.get('refreshToken') as string;
    }
    return localStorage.getItem('df_refresh_token');
  }

  private clearStoredAuth(): void {
    if (environment.electron && this.electronService.isElectron) {
      this.electronService.store.delete('accessToken');
      this.electronService.store.delete('refreshToken');
      this.electronService.store.delete('currentUser');
    } else {
      localStorage.removeItem('df_access_token');
      localStorage.removeItem('df_refresh_token');
      localStorage.removeItem('df_user');
    }
  }
}
