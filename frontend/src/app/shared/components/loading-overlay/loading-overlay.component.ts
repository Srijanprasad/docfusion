import { Component, Input } from '@angular/core';

@Component({
  selector: 'df-loading-overlay',
  template: `
    <div class="loading-overlay" *ngIf="loading">
      <mat-spinner diameter="48"></mat-spinner>
      <p class="loading-text" *ngIf="message">{{ message }}</p>
    </div>
  `,
  styles: [`
    .loading-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.8);
      z-index: 1000;
    }
    .loading-text {
      margin-top: 16px;
      font-size: 14px;
      color: var(--text-color-secondary);
    }
  `],
  standalone: false
})
export class LoadingOverlayComponent {
  @Input() loading = false;
  @Input() message = '';
}
