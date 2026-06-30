import { Component, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { searchDocument, clearSearch as clearSearchAction } from '../../../../core/store/reader/reader.actions';
import { selectSearchResults, selectSearchCurrentMatch, selectSearchTotalResults } from '../../../../core/store/reader/reader.selectors';

@Component({
  selector: 'df-search-bar',
  standalone: false,
  template: `
    <div class="search-bar">
      <div class="search-input-wrapper">
        <mat-icon class="search-icon">search</mat-icon>
        <input
          #searchInput
          [formControl]="searchControl"
          type="text"
          placeholder="Search document..."
          class="search-input"
          (keydown.escape)="closeSearch()">
        <button *ngIf="searchControl.value" mat-icon-button class="clear-btn"
          (click)="clearSearch()" matTooltip="Clear">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="search-meta" *ngIf="totalResults > 0">
        <span class="match-counter">{{ currentMatch }} / {{ totalResults }}</span>
        <button mat-icon-button (click)="prevMatch()" matTooltip="Previous match (Shift+Enter)" size="small">
          <mat-icon>keyboard_arrow_up</mat-icon>
        </button>
        <button mat-icon-button (click)="nextMatch()" matTooltip="Next match (Enter)" size="small">
          <mat-icon>keyboard_arrow_down</mat-icon>
        </button>
      </div>

      <div class="search-divider"></div>

      <button mat-icon-button [matMenuTriggerFor]="optionsMenu"
        matTooltip="Search options" class="options-btn"
        [class.active]="caseSensitive || wholeWord || useRegex">
        <mat-icon>tune</mat-icon>
      </button>
      <mat-menu #optionsMenu="matMenu" xPosition="before">
        <div class="search-options-menu">
          <mat-checkbox [(ngModel)]="caseSensitive" (change)="onOptionChange()">
            <span class="option-label">Aa</span> Case sensitive
          </mat-checkbox>
          <mat-checkbox [(ngModel)]="wholeWord" (change)="onOptionChange()">
            <span class="option-label">WW</span> Whole word
          </mat-checkbox>
          <mat-checkbox [(ngModel)]="useRegex" (change)="onOptionChange()">
            <span class="option-label">.*</span> Regex
          </mat-checkbox>
        </div>
      </mat-menu>

      <button mat-icon-button (click)="closeSearch()" matTooltip="Close search (Escape)">
        <mat-icon>close</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      background: var(--surface-bg, #fff);
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      z-index: 100;
    }
    .search-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      animation: slideDown 0.2s ease;
    }
    @keyframes slideDown {
      from { transform: translateY(-100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .search-input-wrapper {
      display: flex;
      align-items: center;
      flex: 1;
      max-width: 400px;
      background: var(--input-bg, #f5f5f5);
      border-radius: 6px;
      padding: 0 8px;
      border: 1px solid var(--border-color, #e0e0e0);
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .search-input-wrapper:focus-within {
      border-color: var(--primary, #1976d2);
      box-shadow: 0 0 0 2px rgba(25,118,210,0.15);
    }
    .search-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: var(--text-secondary, #666);
      margin-right: 8px;
      flex-shrink: 0;
    }
    .search-input {
      border: none;
      outline: none;
      flex: 1;
      font-size: 14px;
      background: transparent;
      padding: 8px 0;
      color: var(--text-primary, #333);
      min-width: 0;
    }
    .search-input::placeholder { color: var(--text-hint, #999); }
    .clear-btn {
      width: 28px;
      height: 28px;
      line-height: 28px;
      flex-shrink: 0;
    }
    .clear-btn mat-icon { font-size: 18px; width: 18px; height: 18px; line-height: 18px; }
    .search-meta {
      display: flex;
      align-items: center;
      gap: 2px;
      white-space: nowrap;
      font-size: 12px;
      color: var(--text-secondary, #666);
    }
    .match-counter {
      font-variant-numeric: tabular-nums;
      min-width: 60px;
      text-align: center;
    }
    .search-divider {
      width: 1px;
      height: 20px;
      background: var(--border-color, #e0e0e0);
      margin: 0 2px;
    }
    .options-btn.active { color: var(--primary, #1976d2); }
    .search-options-menu {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 12px 16px;
      min-width: 180px;
    }
    .option-label {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      font-weight: 600;
      font-size: 12px;
    }
  `]
})
export class SearchBarComponent implements OnInit, OnDestroy {
  @Output() nextMatch = new EventEmitter<void>();
  @Output() prevMatch = new EventEmitter<void>();

  searchControl = new FormControl('');
  caseSensitive = false;
  wholeWord = false;
  useRegex = false;
  totalResults = 0;
  currentMatch = 0;

  private destroy$ = new Subject<void>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      if (query && query.trim()) {
        this.store.dispatch(searchDocument({
          query: query.trim(),
          caseSensitive: this.caseSensitive,
          wholeWord: this.wholeWord,
          regex: this.useRegex
        }));
      }
    });

    this.store.select(selectSearchTotalResults).pipe(
      takeUntil(this.destroy$)
    ).subscribe(total => {
      this.totalResults = total;
    });
    this.store.select(selectSearchCurrentMatch).pipe(
      takeUntil(this.destroy$)
    ).subscribe(current => {
      this.currentMatch = current;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.store.dispatch(clearSearchAction());
  }

  closeSearch(): void {
    this.store.dispatch(clearSearchAction());
  }

  onOptionChange(): void {
    const query = this.searchControl.value;
    if (query && query.trim()) {
      this.store.dispatch(searchDocument({
        query: query.trim(),
        caseSensitive: this.caseSensitive,
        wholeWord: this.wholeWord,
        regex: this.useRegex
      }));
    }
  }
}
