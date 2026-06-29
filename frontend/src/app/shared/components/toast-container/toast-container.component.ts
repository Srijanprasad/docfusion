import { Component } from '@angular/core';

export interface ToastMessage {
  id: string;
  severity: 'success' | 'info' | 'warn' | 'error';
  summary: string;
  detail?: string;
}

@Component({
  selector: 'df-toast-container',
  template: `
    <div class="toast-container">
      <div
        *ngFor="let toast of toasts"
        class="toast"
        [class.toast-success]="toast.severity === 'success'"
        [class.toast-info]="toast.severity === 'info'"
        [class.toast-warn]="toast.severity === 'warn'"
        [class.toast-error]="toast.severity === 'error'"
      >
        <mat-icon class="toast-icon">
          {{ toast.severity === 'success' ? 'check_circle' : toast.severity === 'info' ? 'info' : toast.severity === 'warn' ? 'warning' : 'error' }}
        </mat-icon>
        <div class="toast-content">
          <div class="toast-summary">{{ toast.summary }}</div>
          <div class="toast-detail" *ngIf="toast.detail">{{ toast.detail }}</div>
        </div>
        <button mat-icon-button class="toast-close" (click)="removeToast(toast.id)">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 16px;
      right: 16px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 400px;
    }
    .toast {
      display: flex;
      align-items: flex-start;
      padding: 12px 16px;
      border-radius: var(--border-radius-md);
      background: white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      gap: 12px;
      animation: slideIn 0.3s ease;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .toast-success { border-left: 4px solid #22c55e; }
    .toast-info { border-left: 4px solid #3b82f6; }
    .toast-warn { border-left: 4px solid #f59e0b; }
    .toast-error { border-left: 4px solid #ef4444; }
    .toast-icon { font-size: 20px; width: 20px; height: 20px; }
    .toast-success .toast-icon { color: #22c55e; }
    .toast-info .toast-icon { color: #3b82f6; }
    .toast-warn .toast-icon { color: #f59e0b; }
    .toast-error .toast-icon { color: #ef4444; }
    .toast-content { flex: 1; }
    .toast-summary { font-weight: 600; font-size: 14px; }
    .toast-detail { font-size: 12px; color: var(--text-color-secondary); margin-top: 2px; }
    .toast-close { width: 24px; height: 24px; line-height: 24px; }
  `],
  standalone: false
})
export class ToastContainerComponent {
  toasts: ToastMessage[] = [];

  addToast(toast: ToastMessage): void {
    this.toasts.push(toast);
    setTimeout(() => this.removeToast(toast.id), 5000);
  }

  removeToast(id: string): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }
}
