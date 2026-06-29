import { Component, Input } from '@angular/core';

@Component({
  selector: 'df-progress-card',
  template: `
    <div class="progress-card" (click)="onClick()">
      <div class="progress-card-header">
        <mat-icon class="progress-icon">{{ icon }}</mat-icon>
        <span class="progress-label">{{ label }}</span>
      </div>
      <div class="progress-card-value">{{ value }}</div>
      <mat-progress-bar
        mode="determinate"
        [value]="progress"
        class="progress-bar"
      ></mat-progress-bar>
      <div class="progress-card-footer" *ngIf="footer">
        <span class="progress-footer-text">{{ footer }}</span>
      </div>
    </div>
  `,
  styles: [`
    .progress-card {
      padding: 20px;
      border-radius: var(--border-radius-lg);
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .progress-card:hover {
      box-shadow: var(--card-shadow-hover);
      transform: translateY(-2px);
    }
    .progress-card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }
    .progress-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: var(--primary-color);
    }
    .progress-label {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-color-secondary);
    }
    .progress-card-value {
      font-size: 28px;
      font-weight: 700;
      color: var(--text-color);
      margin-bottom: 12px;
    }
    .progress-bar {
      margin-bottom: 8px;
    }
    .progress-card-footer {
      margin-top: 4px;
    }
    .progress-footer-text {
      font-size: 12px;
      color: var(--text-color-secondary);
    }
  `],
  standalone: false
})
export class ProgressCardComponent {
  @Input() icon = 'trending_up';
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() progress = 0;
  @Input() footer = '';

  onClick(): void {}
}
