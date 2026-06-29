import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { LoggerService } from '../services/logger.service';
import { NotificationService } from '../services/notification.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private logger: LoggerService,
    private notificationService: NotificationService
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && !request.url.includes('/auth/')) {
          return this.handleUnauthorized(request, next);
        }
        this.logger.error(`HTTP Error ${error.status}: ${error.message}`, error);
        const message = this.getErrorMessage(error);
        this.notificationService.showError(message);
        return throwError(() => error);
      })
    );
  }

  private handleUnauthorized(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return this.authService.refreshToken().pipe(
      switchMap(() => {
        const cloned = request.clone({
          setHeaders: { Authorization: `Bearer ${this.authService.accessToken}` }
        });
        return next.handle(cloned);
      }),
      catchError(refreshError => {
        this.authService.logout();
        return throwError(() => refreshError);
      })
    );
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.error?.message) return error.error.message;
    switch (error.status) {
      case 400: return 'Invalid request. Please check your input.';
      case 403: return 'You do not have permission to perform this action.';
      case 404: return 'The requested resource was not found.';
      case 409: return 'A conflict occurred. The resource may already exist.';
      case 413: return 'The file is too large to upload.';
      case 422: return 'Unable to process the file. It may be corrupted or in an unsupported format.';
      case 429: return 'Too many requests. Please try again later.';
      case 500: return 'An internal server error occurred. Please try again.';
      case 503: return 'The service is temporarily unavailable. Please try again later.';
      default: return 'An unexpected error occurred.';
    }
  }
}
