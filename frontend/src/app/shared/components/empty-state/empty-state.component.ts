import { Component, Input } from '@angular/core';

@Component({
  selector: 'df-empty-state',
  standalone: false,
  template: `
    <div class="empty-state">
      <div class="empty-state-icon">
        <mat-icon class="empty-icon">{{ icon }}</mat-icon>
      </div>
      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-message">{{ message }}</p>
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 64px 24px;
      text-align: center;
    }
    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: var(--text-color-disabled);
      margin-bottom: 16px;
    }
    .empty-title {
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 8px;
      color: var(--text-color);
    }
    .empty-message {
      font-size: 14px;
      color: var(--text-color-secondary);
      margin: 0 0 24px;
      max-width: 400px;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'Nothing here';
  @Input() message = 'There are no items to display.';
}
