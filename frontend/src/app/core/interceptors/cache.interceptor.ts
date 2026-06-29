import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, share } from 'rxjs/operators';
import { CacheService } from '../services/cache.service';

@Injectable()
export class CacheInterceptor implements HttpInterceptor {
  constructor(private cacheService: CacheService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (request.method !== 'GET') {
      return next.handle(request);
    }

    if (request.headers.get('Cache-Control') === 'no-cache') {
      return next.handle(request);
    }

    const cachedResponse = this.cacheService.get(request.urlWithParams);
    if (cachedResponse) {
      return of(new HttpResponse({ body: cachedResponse, status: 200 }));
    }

    return next.handle(request).pipe(
      tap(event => {
        if (event instanceof HttpResponse) {
          this.cacheService.set(request.urlWithParams, event.body);
        }
      })
    );
  }
}
