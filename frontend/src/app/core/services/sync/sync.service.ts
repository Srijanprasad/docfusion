import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { switchMap, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { SyncQueueService, SyncQueueItem } from './sync-queue.service';
import { LoggerService } from '../logger.service';

export interface SyncStatus {
  online: boolean;
  pendingCount: number;
  lastSyncAt: number | null;
  syncing: boolean;
}

@Injectable({ providedIn: 'root' })
export class SyncService {
  private readonly apiUrl = `${environment.apiBaseUrl}/sync`;
  private statusSubject = new BehaviorSubject<SyncStatus>({
    online: navigator.onLine,
    pendingCount: 0,
    lastSyncAt: null,
    syncing: false
  });
  status$ = this.statusSubject.asObservable();

  online$ = new BehaviorSubject<boolean>(navigator.onLine);

  constructor(
    private http: HttpClient,
    private queueService: SyncQueueService,
    private logger: LoggerService,
    private ngZone: NgZone
  ) {
    this.setupNetworkListeners();
    this.refreshPendingCount();
  }

  get status(): SyncStatus {
    return this.statusSubject.value;
  }

  get isOnline(): boolean {
    return navigator.onLine;
  }

  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.ngZone.run(() => {
        this.online$.next(true);
        this.updateStatus({ online: true });
        this.syncAll().subscribe();
      });
    });

    window.addEventListener('offline', () => {
      this.ngZone.run(() => {
        this.online$.next(false);
        this.updateStatus({ online: false });
      });
    });
  }

  async refreshPendingCount(): Promise<void> {
    const count = await this.queueService.getPendingCount();
    this.updateStatus({ pendingCount: count });
  }

  syncAll(): Observable<any> {
    if (!this.isOnline) {
      return of({ offline: true });
    }

    this.updateStatus({ syncing: true });

    return from(this.queueService.getPending()).pipe(
      switchMap((items) => {
        if (items.length === 0) {
          this.updateStatus({ syncing: false, lastSyncAt: Date.now() });
          return of({ noItems: true });
        }

        const operations = items.map(item => ({
          entityType: item.entityType,
          entityId: item.entityId,
          operation: item.operation,
          payload: item.payload,
          clientVersion: item.clientVersion
        }));

        return this.http.post(`${this.apiUrl}/batch`, { operations }).pipe(
          tap(async (response: any) => {
            if (response?.results) {
              for (const result of response.results) {
                if (result.status === 'COMPLETED') {
                  await this.queueService.markCompleted(result.id);
                } else if (result.status === 'FAILED') {
                  await this.queueService.markFailed(result.id, result.errorMessage || 'Sync failed');
                }
              }
            }
            this.updateStatus({ syncing: false, lastSyncAt: Date.now() });
            await this.refreshPendingCount();
          }),
          catchError(async (error) => {
            this.logger.error('Sync failed', error);
            this.updateStatus({ syncing: false });
            return { error: true };
          })
        );
      })
    );
  }

  async enqueueLocal(entityType: string, entityId: string, operation: 'CREATE' | 'UPDATE' | 'DELETE', payload: any): Promise<SyncQueueItem> {
    const item = await this.queueService.enqueue({
      entityType,
      entityId,
      operation,
      payload: typeof payload === 'string' ? payload : JSON.stringify(payload)
    });
    await this.refreshPendingCount();

    if (this.isOnline) {
      this.syncAll().subscribe();
    }

    return item;
  }

  private updateStatus(partial: Partial<SyncStatus>): void {
    this.statusSubject.next({ ...this.statusSubject.value, ...partial });
  }
}
