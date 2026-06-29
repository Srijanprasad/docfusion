import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SyncService } from '../../../core/services/sync/sync.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

interface Conflict {
  id: string;
  entityType: string;
  entityId: string;
  clientPayload: string;
  serverPayload: string;
  resolution: string;
  createdAt: number;
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatTableModule,
    MatButtonModule,
    MatChipsModule,
    MatDialogModule,
    MatTooltipModule,
    PageHeaderComponent
  ],
  selector: 'df-conflict-resolution',
  template: `
    <div class="conflicts-page">
      <df-page-header title="Sync Conflicts" subtitle="Resolve conflicts between local and server data">
      </df-page-header>

      <table mat-table [dataSource]="conflicts" class="conflicts-table">
        <ng-container matColumnDef="entityType">
          <th mat-header-cell *matHeaderCellDef>Entity</th>
          <td mat-cell *matCellDef="let c">{{ c.entityType }}</td>
        </ng-container>

        <ng-container matColumnDef="entityId">
          <th mat-header-cell *matHeaderCellDef>ID</th>
          <td mat-cell *matCellDef="let c" class="mono">{{ c.entityId | slice:0:8 }}...</td>
        </ng-container>

        <ng-container matColumnDef="resolution">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let c">
            <mat-chip [class]="'res-' + c.resolution.toLowerCase()" highlighted>
              {{ c.resolution }}
            </mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="createdAt">
          <th mat-header-cell *matHeaderCellDef>Created</th>
          <td mat-cell *matCellDef="let c">{{ c.createdAt | date:'medium' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let c">
            <button mat-icon-button color="primary" (click)="resolve(c.id, 'USE_CLIENT')"
                    matTooltip="Use local version">
              <mat-icon>cloud_upload</mat-icon>
            </button>
            <button mat-icon-button color="accent" (click)="resolve(c.id, 'USE_SERVER')"
                    matTooltip="Use server version">
              <mat-icon>cloud_download</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <div *ngIf="conflicts.length === 0" class="empty-state">
        <mat-icon>check_circle</mat-icon>
        <p>No conflicts to resolve</p>
      </div>
    </div>
  `
})
export class ConflictResolutionComponent implements OnInit {
  conflicts: Conflict[] = [];
  displayedColumns = ['entityType', 'entityId', 'resolution', 'createdAt', 'actions'];
  private apiUrl = `${environment.apiBaseUrl}/sync`;

  constructor(
    private http: HttpClient,
    private syncService: SyncService
  ) {}

  ngOnInit(): void {
    this.loadConflicts();
  }

  private loadConflicts(): void {
    this.http.get<Conflict[]>(`${this.apiUrl}/conflicts`).subscribe({
      next: (data) => this.conflicts = data,
      error: () => this.conflicts = []
    });
  }

  resolve(conflictId: string, resolution: string): void {
    this.http.post(`${this.apiUrl}/conflicts/${conflictId}/resolve?resolution=${resolution}`, {}).subscribe({
      next: () => this.loadConflicts()
    });
  }
}
