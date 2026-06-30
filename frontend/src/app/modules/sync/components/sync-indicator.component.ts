import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { Observable } from 'rxjs';
import { selectSyncOnline, selectSyncSyncing, selectPendingCount, selectLastSyncAt } from '../../../core/store/sync/sync.selectors';
import { SyncService } from '../../../core/services/sync/sync.service';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatBadgeModule,
    MatTooltipModule,
    MatMenuModule
  ],
  selector: 'df-sync-indicator',
  template: `
    <button
      mat-icon-button
      [matTooltip]="(isOnline$ | async) ? 'Online' : 'Offline'"
      [matBadge]="(pendingCount$ | async) || 0"
      matBadgeColor="warn"
      matBadgeSize="small"
      [matMenuTriggerFor]="syncMenu">
      <mat-icon [class.syncing]="(syncing$ | async)" class="sync-icon">
        {{ (isOnline$ | async) ? 'cloud_sync' : 'cloud_off' }}
      </mat-icon>
    </button>

    <mat-menu #syncMenu="matMenu" class="sync-menu">
      <div class="sync-menu-header">
        <mat-icon>cloud_sync</mat-icon>
        <span>Sync Status</span>
      </div>

      <div class="sync-menu-item">
        <span>Status</span>
        <span class="sync-status-badge" [class.online]="(isOnline$ | async)" [class.offline]="(isOnline$ | async) === false">
          {{ (isOnline$ | async) ? 'Online' : 'Offline' }}
        </span>
      </div>

      <div class="sync-menu-item">
        <span>Pending</span>
        <span>{{ pendingCount$ | async }}</span>
      </div>

      <div class="sync-menu-item" *ngIf="lastSyncAt$ | async as last">
        <span>Last Sync</span>
        <span>{{ last | date:'HH:mm:ss' }}</span>
      </div>

      <button mat-menu-item (click)="syncNow()" [disabled]="(syncing$ | async) || (isOnline$ | async) === false">
        <mat-icon>sync</mat-icon>
        <span>{{ (syncing$ | async) ? 'Syncing...' : 'Sync Now' }}</span>
      </button>
    </mat-menu>
  `
})
export class SyncIndicatorComponent {
  isOnline$: Observable<boolean>;
  syncing$: Observable<boolean>;
  pendingCount$: Observable<number>;
  lastSyncAt$: Observable<number | null>;

  constructor(
    private store: Store,
    private syncService: SyncService
  ) {
    this.isOnline$ = this.store.select(selectSyncOnline);
    this.syncing$ = this.store.select(selectSyncSyncing);
    this.pendingCount$ = this.store.select(selectPendingCount);
    this.lastSyncAt$ = this.store.select(selectLastSyncAt);
  }

  syncNow(): void {
    this.syncService.syncAll().subscribe();
  }
}
