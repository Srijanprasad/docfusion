import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import {
  selectCurrentPage, selectTotalPages, selectZoom,
  selectViewMode, selectFullscreen, selectCanZoomIn, selectCanZoomOut,
  selectReadingMode
} from '../../../../core/store/reader/reader.selectors';
import {
  setCurrentPage, zoomIn, zoomOut, zoomToFit, zoomToWidth,
  setViewMode, toggleSidebar, setFullscreen,
  rotateClockwise, rotateCounterClockwise,
  setReadingMode,
  navigateBack, navigateForward
} from '../../../../core/store/reader/reader.actions';

@Component({
  selector: 'df-viewer-toolbar',
  standalone: false,
  template: `
    <div class="toolbar">
      <div class="toolbar-left">
        <button mat-icon-button (click)="store.dispatch(toggleSidebar())" matTooltip="Toggle sidebar">
          <mat-icon>menu</mat-icon>
        </button>

        <div class="separator"></div>

        <button mat-icon-button (click)="store.dispatch(navigateBack({documentId: ''}))"
          matTooltip="Go back" [disabled]="(currentPage$ | async) === 1">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <button mat-icon-button (click)="store.dispatch(navigateForward({documentId: ''}))"
          matTooltip="Go forward" [disabled]="false">
          <mat-icon>arrow_forward</mat-icon>
        </button>

        <div class="separator"></div>

        <div class="page-navigator">
          <button mat-icon-button (click)="prevPage()" [disabled]="(currentPage$ | async)! <= 1"
            matTooltip="Previous page">
            <mat-icon>navigate_before</mat-icon>
          </button>
          <mat-form-field appearance="outline" class="page-input" subscriptSizing="dynamic">
            <input matInput type="number" [value]="currentPage$ | async"
              (keydown.enter)="goToPage($event)" min="1"
              [max]="totalPages$ | async" class="page-input-field">
          </mat-form-field>
          <span class="page-total">/ {{ totalPages$ | async }}</span>
          <button mat-icon-button (click)="nextPage()"
            [disabled]="(currentPage$ | async)! >= (totalPages$ | async)!"
            matTooltip="Next page">
            <mat-icon>navigate_next</mat-icon>
          </button>
        </div>
      </div>

      <div class="toolbar-center">
        <div class="zoom-controls">
          <button mat-icon-button (click)="store.dispatch(zoomOut())"
            [disabled]="!(canZoomOut$ | async)" matTooltip="Zoom out">
            <mat-icon>zoom_out</mat-icon>
          </button>
          <span class="zoom-level">{{ (zoom$ | async) | percent:'1.0-0' }}</span>
          <button mat-icon-button (click)="store.dispatch(zoomIn())"
            [disabled]="!(canZoomIn$ | async)" matTooltip="Zoom in">
            <mat-icon>zoom_in</mat-icon>
          </button>
          <button mat-icon-button [matMenuTriggerFor]="zoomMenu" matTooltip="Zoom options">
            <mat-icon>arrow_drop_down</mat-icon>
          </button>
          <mat-menu #zoomMenu="matMenu">
            <button mat-menu-item (click)="store.dispatch(zoomToFit())">Fit page</button>
            <button mat-menu-item (click)="store.dispatch(zoomToWidth())">Fit width</button>
            <button mat-menu-item (click)="setZoom(0.5)">50%</button>
            <button mat-menu-item (click)="setZoom(0.75)">75%</button>
            <button mat-menu-item (click)="setZoom(1)">100%</button>
            <button mat-menu-item (click)="setZoom(1.25)">125%</button>
            <button mat-menu-item (click)="setZoom(1.5)">150%</button>
            <button mat-menu-item (click)="setZoom(2)">200%</button>
            <button mat-menu-item (click)="setZoom(3)">300%</button>
          </mat-menu>
        </div>
      </div>

      <div class="toolbar-right">
        <div class="view-mode-toggle" appearance="outline" subscriptSizing="dynamic">
          <mat-form-field>
            <mat-select [value]="viewMode$ | async" (selectionChange)="onViewModeChange($event.value)">
              <mat-option value="single">Single</mat-option>
              <mat-option value="continuous">Continuous</mat-option>
              <mat-option value="facing">Facing</mat-option>
              <mat-option value="cover-facing">Cover + Facing</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <button mat-icon-button (click)="store.dispatch(rotateCounterClockwise())"
          matTooltip="Rotate left">
          <mat-icon>rotate_left</mat-icon>
        </button>
        <button mat-icon-button (click)="store.dispatch(rotateClockwise())"
          matTooltip="Rotate right">
          <mat-icon>rotate_right</mat-icon>
        </button>

        <div class="separator"></div>

        <button mat-icon-button (click)="toggleFullscreen()" matTooltip="Fullscreen">
          <mat-icon>{{ (fullscreen$ | async) ? 'fullscreen_exit' : 'fullscreen' }}</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 8px;
      background: var(--toolbar-bg, #f5f5f5);
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      min-height: 48px;
      gap: 8px;
      user-select: none;
    }
    .toolbar-left,
    .toolbar-center,
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .toolbar-center { flex: 1; justify-content: center; }
    .separator {
      width: 1px;
      height: 24px;
      background: var(--border-color, #e0e0e0);
      margin: 0 4px;
    }
    .page-navigator { display: flex; align-items: center; gap: 2px; }
    .page-input { width: 60px; }
    .page-input-field { text-align: center; }
    .page-total { font-size: 13px; color: var(--text-secondary, #666); }
    .zoom-controls { display: flex; align-items: center; gap: 2px; }
    .zoom-level { font-size: 13px; min-width: 48px; text-align: center; }
    .view-mode-toggle { width: 120px; }
  `]
})
export class ViewerToolbarComponent {
  @Input() documentId: string = '';

  currentPage$: Observable<number> = this.store.select(selectCurrentPage);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);
  zoom$: Observable<number> = this.store.select(selectZoom);
  viewMode$: Observable<string> = this.store.select(selectViewMode);
  fullscreen$: Observable<boolean> = this.store.select(selectFullscreen);
  canZoomIn$: Observable<boolean> = this.store.select(selectCanZoomIn);
  canZoomOut$: Observable<boolean> = this.store.select(selectCanZoomOut);
  readingMode$: Observable<string> = this.store.select(selectReadingMode);

  protected readonly toggleSidebar = toggleSidebar;
  protected readonly navigateBack = navigateBack;
  protected readonly navigateForward = navigateForward;
  protected readonly zoomIn = zoomIn;
  protected readonly zoomOut = zoomOut;
  protected readonly zoomToFit = zoomToFit;
  protected readonly zoomToWidth = zoomToWidth;
  protected readonly rotateClockwise = rotateClockwise;
  protected readonly rotateCounterClockwise = rotateCounterClockwise;
  protected readonly setFullscreen = setFullscreen;

  constructor(protected store: Store) {}

  prevPage(): void {
    this.store.dispatch(setCurrentPage({ page: this.getCurrentPage() - 1 }));
  }

  nextPage(): void {
    this.store.dispatch(setCurrentPage({ page: this.getCurrentPage() + 1 }));
  }

  goToPage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const page = parseInt(input.value, 10);
    if (page > 0) {
      this.store.dispatch(setCurrentPage({ page }));
    }
  }

  setZoom(zoom: number): void {
    this.store.dispatch(setZoomAction(zoom));
  }

  onViewModeChange(mode: string): void {
    this.store.dispatch(setViewModeAction(mode as any));
  }

  toggleFullscreen(): void {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      el.requestFullscreen().then(() =>
        this.store.dispatch(setFullscreen({ fullscreen: true }))
      );
    } else {
      document.exitFullscreen().then(() =>
        this.store.dispatch(setFullscreen({ fullscreen: false }))
      );
    }
  }

  private getCurrentPage(): number {
    let val = 1;
    this.currentPage$.subscribe(p => val = p).unsubscribe();
    return val;
  }
}

function setZoomAction(zoom: number) {
  return { type: '[Viewer] Set Zoom', zoom };
}
function setViewModeAction(mode: 'single' | 'continuous' | 'facing' | 'cover-facing') {
  return { type: '[Viewer] Set View Mode', mode };
}
