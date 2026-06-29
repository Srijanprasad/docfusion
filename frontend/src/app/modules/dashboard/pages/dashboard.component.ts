import { Component } from '@angular/core';

@Component({
  standalone: false,
  template: `
    <div class="dashboard-page">
      <df-page-header title="Dashboard" subtitle="Welcome to DocFusion Enterprise">
        <button mat-raised-button color="primary" routerLink="/documents">
          <mat-icon>add</mat-icon> Open Document
        </button>
      </df-page-header>

      <div class="dashboard-grid">
        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Recent Documents</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p class="text-secondary">No recent documents</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Reading Progress</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p class="text-secondary">No reading data yet</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Quick Actions</mat-card-title>
          </mat-card-header>
          <mat-card-content class="quick-actions">
            <button mat-stroked-button routerLink="/converter" class="action-btn">
              <mat-icon>swap_horiz</mat-icon> Convert Document
            </button>
            <button mat-stroked-button routerLink="/ocr" class="action-btn">
              <mat-icon>text_snippet</mat-icon> OCR
            </button>
            <button mat-stroked-button routerLink="/bookmarks" class="action-btn">
              <mat-icon>bookmark</mat-icon> Bookmarks
            </button>
            <button mat-stroked-button routerLink="/analytics" class="action-btn">
              <mat-icon>analytics</mat-icon> Analytics
            </button>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page { padding: 0; }
    .dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px; margin-top: 24px; }
    .dashboard-card mat-card-header { margin-bottom: 16px; }
    .quick-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .action-btn { display: flex; align-items: center; gap: 8px; padding: 12px; height: auto; }
  `]
})
export class DashboardComponent {}
