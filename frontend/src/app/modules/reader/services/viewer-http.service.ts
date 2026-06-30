import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, retry, map, switchMap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ViewerHttpService {
  private readonly apiUrl = `${environment.apiBaseUrl}/viewer`;

  constructor(private http: HttpClient) {}

  get<T>(path: string, params?: HttpParams | Record<string, any>, responseType?: 'json' | 'blob'): Observable<T> {
    const options: any = { params };
    if (responseType === 'blob') options.responseType = 'blob';
    return this.http.get<T>(`${this.apiUrl}${path}`, options).pipe(
      retry(1),
      catchError(err => this.handleError(err))
    );
  }

  post<T>(path: string, body?: any, responseType?: 'json' | 'blob'): Observable<T> {
    const options: any = {};
    if (responseType === 'blob') options.responseType = 'blob';
    return this.http.post<T>(`${this.apiUrl}${path}`, body, options).pipe(
      retry(1),
      catchError(err => this.handleError(err))
    );
  }

  put<T>(path: string, body?: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}${path}`, body).pipe(
      catchError(err => this.handleError(err))
    );
  }

  patch<T>(path: string, body?: any): Observable<T> {
    return this.http.patch<T>(`${this.apiUrl}${path}`, body).pipe(
      catchError(err => this.handleError(err))
    );
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}${path}`).pipe(
      catchError(err => this.handleError(err))
    );
  }

  upload<T>(path: string, formData: FormData): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}${path}`, formData).pipe(
      catchError(err => this.handleError(err))
    );
  }

  blobToBase64(blob: Blob): Observable<string> {
    return new Observable<string>(subscriber => {
      const reader = new FileReader();
      reader.onloadend = () => {
        subscriber.next(reader.result as string);
        subscriber.complete();
      };
      reader.onerror = () => subscriber.error('Failed to convert blob to base64');
      reader.readAsDataURL(blob);
    });
  }

  toParams(record: Record<string, any>): HttpParams {
    let params = new HttpParams();
    Object.entries(record).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params = params.set(key, String(value));
      }
    });
    return params;
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    let message = 'An unknown error occurred';
    if (err.error instanceof ErrorEvent) {
      message = err.error.message;
    } else {
      message = err.error?.message || err.message || `Server error (${err.status})`;
    }
    return throwError(() => ({ status: err.status, message }));
  }
}
