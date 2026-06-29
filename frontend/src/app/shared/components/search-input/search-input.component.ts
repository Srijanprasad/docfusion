import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'df-search-input',
  template: `
    <div class="search-input-wrapper" [class.focused]="focused">
      <mat-icon class="search-icon">search</mat-icon>
      <input
        #input
        type="text"
        class="search-input"
        [placeholder]="placeholder"
        [value]="value"
        (input)="onInput(input.value)"
        (focus)="focused = true"
        (blur)="focused = false"
        (keydown.escape)="onClear()"
      />
      <button *ngIf="value" mat-icon-button class="clear-btn" (click)="onClear()">
        <mat-icon>close</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .search-input-wrapper {
      display: flex;
      align-items: center;
      background: var(--surface-ground);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-md);
      padding: 4px 8px;
      transition: border-color 0.2s;
    }
    .search-input-wrapper.focused {
      border-color: var(--primary-color);
    }
    .search-icon {
      color: var(--text-color-secondary);
      margin-right: 8px;
      font-size: 20px;
    }
    .search-input {
      border: none;
      outline: none;
      background: transparent;
      flex: 1;
      font-size: 14px;
      color: var(--text-color);
      padding: 6px 0;
    }
    .clear-btn {
      width: 24px;
      height: 24px;
      line-height: 24px;
    }
  `],
  standalone: false
})
export class SearchInputComponent {
  @Input() value = '';
  @Input() placeholder = 'Search...';
  @Output() valueChange = new EventEmitter<string>();
  @Output() clear = new EventEmitter<void>();

  focused = false;

  onInput(value: string): void {
    this.value = value;
    this.valueChange.emit(value);
  }

  onClear(): void {
    this.value = '';
    this.valueChange.emit('');
    this.clear.emit();
  }
}
