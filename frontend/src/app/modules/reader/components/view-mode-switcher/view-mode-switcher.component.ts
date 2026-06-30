import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import {
  selectViewMode, selectReadingMode, selectFullscreen
} from '../../../../core/store/reader/reader.selectors';
import {
  setViewMode, setReadingMode, setFullscreen,
  rotateClockwise, rotateCounterClockwise
} from '../../../../core/store/reader/reader.actions';

export type ViewMode = 'single' | 'continuous' | 'facing' | 'cover-facing';
export type ReadingModeType = 'normal' | 'dark' | 'sepia' | 'high-contrast' | 'night';

@Component({
  selector: 'df-view-mode-switcher',
  standalone: false,
  template: `
    <div class="view-mode-switcher">
      <div class="switcher-group">
        <button mat-icon-button
          [class.active]="(viewMode$ | async) === 'single'"
          (click)="setViewMode('single')" matTooltip="Single Page">
          <mat-icon>chrome_reader_mode</mat-icon>
        </button>
        <button mat-icon-button
          [class.active]="(viewMode$ | async) === 'continuous'"
          (click)="setViewMode('continuous')" matTooltip="Continuous Scroll">
          <mat-icon>view_stream</mat-icon>
        </button>
        <button mat-icon-button
          [class.active]="(viewMode$ | async) === 'facing'"
          (click)="setViewMode('facing')" matTooltip="Two Page">
          <mat-icon>view_column</mat-icon>
        </button>
        <button mat-icon-button
          [class.active]="(viewMode$ | async) === 'cover-facing'"
          (click)="setViewMode('cover-facing')" matTooltip="Book View">
          <mat-icon>menu_book</mat-icon>
        </button>
      </div>

      <div class="separator"></div>

      <button mat-icon-button [matMenuTriggerFor]="readingMenu"
        [class.active]="(readingMode$ | async) !== 'normal'"
        matTooltip="Reading mode">
        <mat-icon>visibility</mat-icon>
      </button>
      <mat-menu #readingMenu="matMenu">
        <button mat-menu-item (click)="setReadingMode('normal')"
          [class.active]="(readingMode$ | async) === 'normal'">
          <mat-icon>light_mode</mat-icon> Normal
        </button>
        <button mat-menu-item (click)="setReadingMode('dark')"
          [class.active]="(readingMode$ | async) === 'dark'">
          <mat-icon>dark_mode</mat-icon> Dark
        </button>
        <button mat-menu-item (click)="setReadingMode('sepia')"
          [class.active]="(readingMode$ | async) === 'sepia'">
          <mat-icon>auto_awesome</mat-icon> Sepia
        </button>
        <button mat-menu-item (click)="setReadingMode('high-contrast')"
          [class.active]="(readingMode$ | async) === 'high-contrast'">
          <mat-icon>contrast</mat-icon> High Contrast
        </button>
        <button mat-menu-item (click)="setReadingMode('night')"
          [class.active]="(readingMode$ | async) === 'night'">
          <mat-icon>bedtime</mat-icon> Night Mode
        </button>
      </mat-menu>

      <div class="separator"></div>

      <button mat-icon-button (click)="onRotateCW()" matTooltip="Rotate clockwise">
        <mat-icon>rotate_right</mat-icon>
      </button>
      <button mat-icon-button (click)="onRotateCCW()" matTooltip="Rotate counter-clockwise">
        <mat-icon>rotate_left</mat-icon>
      </button>

      <div class="separator"></div>

      <button mat-icon-button (click)="toggleFullscreen()" matTooltip="Fullscreen (F11)">
        <mat-icon>{{ (fullscreen$ | async) ? 'fullscreen_exit' : 'fullscreen' }}</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .view-mode-switcher {
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .switcher-group {
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .separator {
      width: 1px;
      height: 24px;
      background: var(--border-color, #e0e0e0);
      margin: 0 4px;
    }
    .active { color: var(--primary, #1976d2); }
  `]
})
export class ViewModeSwitcherComponent implements OnInit {
  viewMode$: Observable<string> = this.store.select(selectViewMode);
  readingMode$: Observable<string> = this.store.select(selectReadingMode);
  fullscreen$: Observable<boolean> = this.store.select(selectFullscreen);

  constructor(private store: Store) {}

  ngOnInit(): void {}

  setViewMode(mode: ViewMode): void {
    this.store.dispatch(setViewMode({ mode }));
  }

  setReadingMode(mode: ReadingModeType): void {
    this.store.dispatch(setReadingMode({ mode }));
  }

  onRotateCW(): void {
    this.store.dispatch(rotateClockwise());
  }

  onRotateCCW(): void {
    this.store.dispatch(rotateCounterClockwise());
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
}
