import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { SyncService } from '../../../core/services/sync/sync.service';
import { SyncQueueItem, SyncQueueService } from '../../../core/services/sync/sync-queue.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatTableModule,
    MatButtonModule,
    MatChipsModule,
    PageHeaderComponent
  ],
  selector: 'df-sync-queue',
  template: `
    <div class="sync-queue-page">
      <df-page-header title="Sync Queue" subtitle="Pending and completed synchronization operations">
      </df-page-header>

      <div class="sync-actions">
        <button mat-raised-button color="primary" (click)="syncNow()" [disabled]="syncing">
          <mat-icon>sync</mat-icon>
          {{ syncing ? 'Syncing...' : 'Sync All' }}
        </button>
        <button mat-stroked-button (click)="retryFailed()">
          <mat-icon>refresh</mat-icon>
          Retry Failed
        </button>
        <button mat-stroked-button (click)="clearCompleted()">
          <mat-icon>clear_all</mat-icon>
          Clear Completed
        </button>
      </div>

      <table mat-table [dataSource]="items" class="sync-table">
        <ng-container matColumnDef="entityType">
          <th mat-header-cell *matHeaderCellDef>Entity</th>
          <td mat-cell *matCellDef="let item">{{ item.entityType }}</td>
        </ng-container>

        <ng-container matColumnDef="operation">
          <th mat-header-cell *matHeaderCellDef>Operation</th>
          <td mat-cell *matCellDef="let item">
            <mat-chip [class]="'op-' + item.operation.toLowerCase()" highlighted>
              {{ item.operation }}
            </mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let item">
            <mat-chip [class]="'status-' + item.status.toLowerCase()" highlighted>
              {{ item.status }}
            </mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="retryCount">
          <th mat-header-cell *matHeaderCellDef>Retries</th>
          <td mat-cell *matCellDef="let item">{{ item.retryCount }}/{{ item.maxRetries }}</td>
        </ng-container>

        <ng-container matColumnDef="createdAt">
          <th mat-header-cell *matHeaderCellDef>Created</th>
          <td mat-cell *matCellDef="let item">{{ item.createdAt | date:'medium' }}</td>
        </ng-container>

        <ng-container matColumnDef="errorMessage">
          <th mat-header-cell *matHeaderCellDef>Error</th>
          <td mat-cell *matCellDef="let item" class="error-cell">{{ item.errorMessage || '-' }}</td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <div *ngIf="items.length === 0" class="empty-state">
        <mat-icon>cloud_done</mat-icon>
        <p>No sync operations pending</p>
      </div>
    </div>
  `
})
export class SyncQueueComponent implements OnInit {
  items: SyncQueueItem[] = [];
  syncing = false;
  displayedColumns = ['entityType', 'operation', 'status', 'retryCount', 'createdAt', 'errorMessage'];

  constructor(
    private syncService: SyncService,
    private queueService: SyncQueueService
  ) {}

  async ngOnInit(): Promise<void> {
    this.syncService.status$.subscribe(s => this.syncing = s.syncing);
    this.items = await this.queueService.getAll();
  }

  syncNow(): void {
    this.syncService.syncAll().subscribe(async () => {
      this.items = await this.queueService.getAll();
    });
  }

  async retryFailed(): Promise<void> {
    await this.queueService.retryFailed();
    this.items = await this.queueService.getAll();
    this.syncService.syncAll().subscribe();
  }

  async clearCompleted(): Promise<void> {
    await this.queueService.clearCompleted();
    this.items = await this.queueService.getAll();
  }
}
