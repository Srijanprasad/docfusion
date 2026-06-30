import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import {
  selectZoom, selectCanZoomIn, selectCanZoomOut
} from '../../../../core/store/reader/reader.selectors';
import {
  zoomIn, zoomOut, setZoom, zoomToFit, zoomToWidth
} from '../../../../core/store/reader/reader.actions';

@Component({
  selector: 'df-zoom-controls',
  standalone: false,
  template: `
    <div class="zoom-controls">
      <button mat-icon-button (click)="onZoomOut()" [disabled]="(canZoomOut$ | async) === false"
        matTooltip="Zoom out (Ctrl+-)">
        <mat-icon>zoom_out</mat-icon>
      </button>

      <button mat-icon-button [matMenuTriggerFor]="zoomMenu"
        class="zoom-level-btn" matTooltip="Zoom level">
        <span class="zoom-percent">{{ (zoom$ | async) | percent:'1.0-0' }}</span>
        <mat-icon class="dropdown-icon">arrow_drop_down</mat-icon>
      </button>
      <mat-menu #zoomMenu="matMenu" class="zoom-menu">
        <div class="zoom-presets">
          <button *ngFor="let preset of zoomPresets" mat-menu-item (click)="setZoomLevel(preset)"
            [class.active]="Math.abs((zoom$ | async) - preset) < 0.01">
            {{ preset | percent:'1.0-0' }}
          </button>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="onZoomToFit()">
            <mat-icon>fit_screen</mat-icon> Fit Page
          </button>
          <button mat-menu-item (click)="onZoomToWidth()">
            <mat-icon>width</mat-icon> Fit Width
          </button>
          <button mat-menu-item (click)="onZoomToHeight()">
            <mat-icon>height</mat-icon> Fit Height
          </button>
          <button mat-menu-item (click)="onAutoFit()">
            <mat-icon>auto_fix_high</mat-icon> Auto Fit
          </button>
        </div>
      </mat-menu>

      <button mat-icon-button (click)="onZoomIn()" [disabled]="(canZoomIn$ | async) === false"
        matTooltip="Zoom in (Ctrl++)">
        <mat-icon>zoom_in</mat-icon>
      </button>

      <div class="zoom-slider-container">
        <mat-slider min="0.1" max="10" step="0.05" class="zoom-slider">
          <input matSliderThumb [value]="zoom$ | async" (valueChange)="setZoomLevel($event)">
        </mat-slider>
      </div>
    </div>
  `,
  styles: [`
    .zoom-controls {
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .zoom-level-btn {
      display: flex;
      align-items: center;
      gap: 2px;
      min-width: 60px;
      font-size: 13px;
    }
    .zoom-percent { font-variant-numeric: tabular-nums; }
    .dropdown-icon { font-size: 18px; width: 18px; height: 18px; }
    .zoom-slider-container { width: 100px; margin-left: 4px; }
    .zoom-slider { width: 100%; }
    .zoom-presets {
      max-height: 300px;
      overflow-y: auto;
    }
    .zoom-presets .active { font-weight: 600; color: var(--primary, #1976d2); }
  `]
})
export class ZoomControlsComponent implements OnInit {
  zoom$: Observable<number> = this.store.select(selectZoom);
  canZoomIn$: Observable<boolean> = this.store.select(selectCanZoomIn);
  canZoomOut$: Observable<boolean> = this.store.select(selectCanZoomOut);

  Math = Math;

  zoomPresets = [
    0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 3, 4, 5, 8, 10
  ];

  constructor(private store: Store) {}

  ngOnInit(): void {}

  onZoomIn(): void {
    this.store.dispatch(zoomIn());
  }

  onZoomOut(): void {
    this.store.dispatch(zoomOut());
  }

  setZoomLevel(zoom: number): void {
    this.store.dispatch(setZoom({ zoom }));
  }

  onZoomToFit(): void {
    this.store.dispatch(zoomToFit());
  }

  onZoomToWidth(): void {
    this.store.dispatch(zoomToWidth());
  }

  onZoomToHeight(): void {
    this.store.dispatch(setZoom({ zoom: 1 }));
  }

  onAutoFit(): void {
    this.store.dispatch(zoomToFit());
  }
}
