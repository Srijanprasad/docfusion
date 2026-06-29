import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { SyncService } from './sync.service';
import { SyncQueueService } from './sync-queue.service';

@Injectable()
export class SyncInterceptor implements HttpInterceptor {

  private readonly OFFLINE_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

  constructor(
    private syncService: SyncService,
    private queueService: SyncQueueService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (this.syncService.isOnline) {
      return next.handle(req).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 0 || error.status === 503 || error.status === 502) {
            return this.queueOffline(req);
          }
          return throwError(() => error);
        })
      );
    }

    if (this.OFFLINE_METHODS.includes(req.method)) {
      return this.queueOffline(req);
    }

    return next.handle(req);
  }

  private queueOffline(req: HttpRequest<any>): Observable<HttpEvent<any>> {
    const entityType = this.extractEntityType(req.url);
    const entityId = this.extractEntityId(req.url);
    const operation = this.mapMethodToOperation(req.method);
    const payload = req.body;

    if (entityType && entityId) {
      from(this.syncService.enqueueLocal(entityType, entityId, operation, payload)).subscribe();
    }

    return throwError(() => new HttpErrorResponse({
      status: 0,
      statusText: 'Offline',
      url: req.url,
      error: { message: 'Request queued for sync when back online' }
    }));
  }

  private extractEntityType(url: string): string | null {
    const match = url.match(/\/api\/v1\/([a-z-]+)/);
    return match ? match[1] : null;
  }

  private extractEntityId(url: string): string | null {
    const match = url.match(/\/api\/v1\/[a-z-]+\/([a-f0-9-]{36})/);
    return match ? match[1] : null;
  }

  private mapMethodToOperation(method: string): 'CREATE' | 'UPDATE' | 'DELETE' {
    switch (method) {
      case 'POST': return 'CREATE';
      case 'PUT':
      case 'PATCH': return 'UPDATE';
      case 'DELETE': return 'DELETE';
      default: return 'UPDATE';
    }
  }
}
