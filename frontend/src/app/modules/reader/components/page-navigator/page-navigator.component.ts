import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { selectCurrentPage, selectTotalPages } from '../../../../core/store/reader/reader.selectors';
import { setCurrentPage } from '../../../../core/store/reader/reader.actions';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'df-page-navigator',
  standalone: false,
  template: `
    <div class="page-navigator" [class.floating]="floating">
      <button mat-icon-button (click)="goToFirst()" [disabled]="(currentPage$ | async)! <= 1"
        matTooltip="First page" size="small">
        <mat-icon>first_page</mat-icon>
      </button>
      <button mat-icon-button (click)="prevPage()" [disabled]="(currentPage$ | async)! <= 1"
        matTooltip="Previous page" size="small">
        <mat-icon>chevron_left</mat-icon>
      </button>

      <div class="page-input-group">
        <mat-form-field appearance="outline" class="page-input" subscriptSizing="dynamic">
          <input matInput type="number" [value]="currentPage$ | async"
            (keydown.enter)="goToPage($event)" (blur)="commitPage($event)"
            min="1" [max]="totalPages$ | async" class="page-field">
        </mat-form-field>
        <span class="page-separator">/</span>
        <span class="page-total">{{ totalPages$ | async }}</span>
      </div>

      <button mat-icon-button (click)="nextPage()"
        [disabled]="(currentPage$ | async)! >= (totalPages$ | async)!"
        matTooltip="Next page" size="small">
        <mat-icon>chevron_right</mat-icon>
      </button>
      <button mat-icon-button (click)="goToLast()"
        [disabled]="(currentPage$ | async)! >= (totalPages$ | async)!"
        matTooltip="Last page" size="small">
        <mat-icon>last_page</mat-icon>
      </button>

      <div class="page-slider-container" *ngIf="showSlider">
        <mat-slider min="1" [max]="totalPages$ | async" step="1" discrete class="page-slider">
          <input matSliderThumb [value]="currentPage$ | async" (valueChange)="sliderChange($event)">
        </mat-slider>
        <div class="slider-preview" *ngIf="previewPage" #preview>
          <span class="preview-label">Page {{ previewPage }}</span>
        </div>
      </div>

      <button mat-icon-button (click)="openGoToDialog()" matTooltip="Go to page" size="small">
        <mat-icon>find_replace</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .page-navigator {
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .page-navigator.floating {
      position: absolute;
      bottom: 48px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--surface-bg, #fff);
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      padding: 4px 8px;
      z-index: 50;
    }
    .page-input-group {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .page-input { width: 50px; }
    .page-field { text-align: center; }
    .page-separator { font-size: 13px; color: var(--text-secondary, #666); }
    .page-total {
      font-size: 13px;
      color: var(--text-secondary, #666);
      min-width: 40px;
    }
    .page-slider-container {
      display: flex;
      align-items: center;
      position: relative;
      width: 120px;
      margin: 0 4px;
    }
    .page-slider { width: 100%; }
    .slider-preview {
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      background: var(--text-primary, #333);
      color: #fff;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
      white-space: nowrap;
      pointer-events: none;
      margin-bottom: 4px;
    }
  `]
})
export class PageNavigatorComponent implements OnInit, OnDestroy {
  @Input() floating = false;
  @Input() showSlider = true;

  @Output() pageChanged = new EventEmitter<number>();

  currentPage$: Observable<number> = this.store.select(selectCurrentPage);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);

  previewPage: number | null = null;
  private pageInputValue = '';
  private destroy$ = new Subject<void>();

  constructor(private store: Store, private dialog: MatDialog) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  prevPage(): void {
    this.store.dispatch(setCurrentPage({ page: this.getCurrentPage() - 1 }));
  }

  nextPage(): void {
    this.store.dispatch(setCurrentPage({ page: this.getCurrentPage() + 1 }));
  }

  goToFirst(): void {
    this.store.dispatch(setCurrentPage({ page: 1 }));
  }

  goToLast(): void {
    this.store.dispatch(setCurrentPage({ page: this.getTotalPages() }));
  }

  goToPage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const page = parseInt(input.value, 10);
    if (page > 0 && page <= this.getTotalPages()) {
      this.store.dispatch(setCurrentPage({ page }));
    }
  }

  commitPage(event: Event): void {
    this.goToPage(event);
  }

  sliderChange(value: number): void {
    this.store.dispatch(setCurrentPage({ page: value }));
  }

  openGoToDialog(): void {
    const current = this.getCurrentPage();
    const total = this.getTotalPages();
    const input = prompt(`Go to page (1-${total}):`, String(current));
    if (input) {
      const page = parseInt(input, 10);
      if (page > 0 && page <= total) {
        this.store.dispatch(setCurrentPage({ page }));
        this.pageChanged.emit(page);
      }
    }
  }

  private getCurrentPage(): number {
    let page = 1;
    this.currentPage$.subscribe(p => page = p).unsubscribe();
    return page;
  }

  private getTotalPages(): number {
    let total = 0;
    this.totalPages$.subscribe(t => total = t).unsubscribe();
    return total;
  }
}
