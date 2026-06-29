import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'df-search-bar',
  standalone: false,
  template: `
    <div class="search-bar" [class.expanded]="expanded">
      <mat-form-field appearance="outline" subscriptSizing="dynamic" class="search-field">
        <mat-icon matPrefix>search</mat-icon>
        <input
          #searchInput
          matInput
          type="text"
          [placeholder]="'Search document...'"
          [(ngModel)]="query"
          (keydown.enter)="search()"
          (keydown.escape)="close()">
        <button *ngIf="query" matSuffix mat-icon-button (click)="clear()" size="small">
          <mat-icon>close</mat-icon>
        </button>
      </mat-form-field>

      <div class="search-meta" *ngIf="totalResults > 0">
        <span class="match-count">{{ currentMatch }} of {{ totalResults }} matches</span>
        <button mat-icon-button (click)="prevMatch.emit()" matTooltip="Previous match" size="small">
          <mat-icon>keyboard_arrow_up</mat-icon>
        </button>
        <button mat-icon-button (click)="nextMatch.emit()" matTooltip="Next match" size="small">
          <mat-icon>keyboard_arrow_down</mat-icon>
        </button>
      </div>

      <div class="search-options" [class.visible]="showOptions">
        <mat-checkbox [(ngModel)]="caseSensitive" (change)="onOptionChange()">Aa</mat-checkbox>
        <mat-checkbox [(ngModel)]="wholeWord" (change)="onOptionChange()">WW</mat-checkbox>
        <mat-checkbox [(ngModel)]="useRegex" (change)="onOptionChange()">.*</mat-checkbox>
      </div>

      <button mat-icon-button (click)="showOptions = !showOptions" matTooltip="Search options" size="small">
        <mat-icon>settings</mat-icon>
      </button>

      <button mat-icon-button (click)="close()" matTooltip="Close search" size="small">
        <mat-icon>close</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .search-bar {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      background: var(--surface-bg, #fff);
      border-bottom: 1px solid var(--border-color, #e0e0e0);
    }
    .search-field { flex: 1; }
    .search-meta {
      display: flex;
      align-items: center;
      gap: 2px;
      white-space: nowrap;
      font-size: 12px;
      color: var(--text-secondary);
    }
    .match-count { margin-right: 4px; }
    .search-options {
      display: flex;
      gap: 8px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s;
    }
    .search-options.visible { opacity: 1; pointer-events: auto; }
  `]
})
export class SearchBarComponent {
  @Input() totalResults: number = 0;
  @Input() currentMatch: number = 0;
  @Input() expanded: boolean = false;

  @Output() searchQuery = new EventEmitter<SearchQuery>();
  @Output() nextMatch = new EventEmitter<void>();
  @Output() prevMatch = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  query = '';
  caseSensitive = false;
  wholeWord = false;
  useRegex = false;
  showOptions = false;

  search(): void {
    if (!this.query.trim()) return;
    this.searchQuery.emit({
      query: this.query,
      caseSensitive: this.caseSensitive,
      wholeWord: this.wholeWord,
      regex: this.useRegex
    });
  }

  clear(): void {
    this.query = '';
    this.totalResults = 0;
    this.currentMatch = 0;
  }

  close(): void {
    this.clear();
    this.closed.emit();
  }

  onOptionChange(): void {
    if (this.query) this.search();
  }
}

export interface SearchQuery {
  query: string;
  caseSensitive: boolean;
  wholeWord: boolean;
  regex: boolean;
}
