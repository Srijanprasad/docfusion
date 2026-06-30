import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'df-pdf-forms',
  standalone: false,
  template: `
    <div class="forms-container">
      <mat-card class="coming-soon-card">
        <mat-card-content class="card-content">
          <mat-icon class="feature-icon">description</mat-icon>
          <h2>PDF Forms</h2>
          <p class="message">PDF Forms - Coming soon</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .forms-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      padding: 48px;
    }
    .coming-soon-card {
      max-width: 400px;
      width: 100%;
      text-align: center;
    }
    .card-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 48px 24px;
    }
    .feature-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: var(--primary, #1976d2);
      opacity: 0.5;
    }
    h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 500;
      color: var(--text-primary, #212121);
    }
    .message {
      margin: 0;
      font-size: 14px;
      color: var(--text-secondary, #666);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PdfFormsComponent {}
