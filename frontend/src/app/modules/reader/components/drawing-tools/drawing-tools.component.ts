import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import {
  selectActiveTool, selectActiveColor, selectActiveOpacity,
  selectActiveLineWidth, selectCanUndo, selectCanRedo
} from '../../../../core/store/reader/reader.selectors';
import {
  setActiveTool, setActiveColor, setActiveOpacity, setActiveLineWidth,
  undo, redo, clearPageDrawings
} from '../../../../core/store/reader/reader.actions';

export interface DrawingTool {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'df-drawing-tools',
  standalone: false,
  template: `
    <div class="drawing-palette" [class.minimized]="minimized">
      <div class="palette-header">
        <span class="palette-title">Drawing Tools</span>
        <button mat-icon-button (click)="minimized = !minimized" size="small" class="header-btn">
          <mat-icon>{{ minimized ? 'expand' : 'minimize' }}</mat-icon>
        </button>
      </div>

      <ng-container *ngIf="!minimized">
        <div class="palette-section tools-grid">
          <button *ngFor="let tool of drawingTools"
            class="tool-btn"
            [class.active]="(activeTool$ | async) === tool.id"
            (click)="selectTool(tool.id)"
            [matTooltip]="tool.label"
            matTooltipPosition="right">
            <mat-icon>{{ tool.icon }}</mat-icon>
          </button>
        </div>

        <div class="palette-divider"></div>

        <div class="palette-section">
          <label class="section-label">Stroke</label>
          <div class="slider-group">
            <span class="slider-label">Width: {{ lineWidth$ | async }}px</span>
            <mat-slider min="1" max="20" step="1" discrete>
              <input matSliderThumb [value]="lineWidth$ | async" (valueChange)="setLineWidth($event)">
            </mat-slider>
          </div>
        </div>

        <div class="palette-section">
          <div class="slider-group">
            <span class="slider-label">Opacity: {{ opacity$ | async | number:'1.1-1' }}</span>
            <mat-slider min="0.1" max="1" step="0.1" discrete>
              <input matSliderThumb [value]="opacity$ | async" (valueChange)="setOpacity($event)">
            </mat-slider>
          </div>
        </div>

        <div class="palette-section">
          <label class="section-label">Color</label>
          <div class="color-swatches">
            <button *ngFor="let c of presetColors" class="swatch"
              [style.background]="c"
              [class.selected]="(activeColor$ | async) === c"
              (click)="setColor(c)">
            </button>
            <div class="custom-color-wrapper">
              <input type="color" [value]="activeColor$ | async" (input)="setColor($event.target.value)"
                class="custom-color-input" matTooltip="Custom color">
              <mat-icon class="color-picker-icon">colorize</mat-icon>
            </div>
          </div>
        </div>

        <div class="palette-divider"></div>

        <div class="palette-actions">
          <button mat-icon-button (click)="onUndo()" [disabled]="(canUndo$ | async) === false"
            matTooltip="Undo (Ctrl+Z)" size="small">
            <mat-icon>undo</mat-icon>
          </button>
          <button mat-icon-button (click)="onRedo()" [disabled]="(canRedo$ | async) === false"
            matTooltip="Redo (Ctrl+Y)" size="small">
            <mat-icon>redo</mat-icon>
          </button>
          <button mat-icon-button (click)="clearAll()" matTooltip="Clear all drawings" size="small">
            <mat-icon>delete_sweep</mat-icon>
          </button>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    :host {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 60;
    }
    .drawing-palette {
      background: var(--surface-bg, #fff);
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.18);
      width: 180px;
      overflow: hidden;
      animation: fadeIn 0.2s ease;
    }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(-50%) scale(0.95); } to { opacity: 1; transform: translateY(-50%) scale(1); } }
    .palette-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: var(--primary, #1976d2);
      color: #fff;
      font-size: 12px;
      font-weight: 500;
    }
    .header-btn { color: #fff; width: 24px; height: 24px; line-height: 24px; }
    .header-btn mat-icon { font-size: 16px; width: 16px; height: 16px; line-height: 16px; }
    .palette-title { font-size: 12px; }
    .palette-section { padding: 8px 12px; }
    .palette-divider { height: 1px; background: var(--border-color, #e0e0e0); margin: 4px 0; }
    .section-label { font-size: 11px; color: var(--text-secondary, #666); font-weight: 500; display: block; margin-bottom: 4px; }
    .tools-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
    }
    .tool-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: 1px solid transparent;
      border-radius: 6px;
      background: transparent;
      cursor: pointer;
      color: var(--text-secondary, #666);
      transition: all 0.15s;
    }
    .tool-btn:hover { background: var(--hover-bg, rgba(0,0,0,0.05)); color: var(--text-primary, #333); }
    .tool-btn.active {
      background: var(--primary, #1976d2);
      color: #fff;
      border-color: var(--primary, #1976d2);
    }
    .tool-btn mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .slider-group { display: flex; flex-direction: column; gap: 2px; }
    .slider-label { font-size: 11px; color: var(--text-secondary, #666); }
    .color-swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      align-items: center;
    }
    .swatch {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 2px solid transparent;
      cursor: pointer;
      transition: all 0.15s;
      padding: 0;
    }
    .swatch:hover { transform: scale(1.15); }
    .swatch.selected { border-color: var(--text-primary, #333); }
    .custom-color-wrapper {
      position: relative;
      width: 20px;
      height: 20px;
    }
    .custom-color-input {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
      width: 100%;
      height: 100%;
    }
    .color-picker-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: var(--text-secondary, #666);
      pointer-events: none;
    }
    .palette-actions {
      display: flex;
      justify-content: center;
      gap: 4px;
      padding: 6px 12px;
    }
  `]
})
export class DrawingToolsComponent implements OnInit {
  @Output() toolSelected = new EventEmitter<string | null>();

  activeTool$: Observable<string | null> = this.store.select(selectActiveTool);
  activeColor$: Observable<string> = this.store.select(selectActiveColor);
  opacity$: Observable<number> = this.store.select(selectActiveOpacity);
  lineWidth$: Observable<number> = this.store.select(selectActiveLineWidth);
  canUndo$: Observable<boolean> = this.store.select(selectCanUndo);
  canRedo$: Observable<boolean> = this.store.select(selectCanRedo);

  minimized = false;

  presetColors = [
    '#f44336', '#e91e63', '#9c27b0', '#673ab7',
    '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffeb3b', '#ffc107', '#ff9800', '#ff5722',
    '#795548', '#607d8b', '#9e9e9e', '#000000'
  ];

  drawingTools: DrawingTool[] = [
    { id: 'pencil', label: 'Pencil', icon: 'edit' },
    { id: 'brush', label: 'Brush', icon: 'brush' },
    { id: 'marker', label: 'Marker', icon: 'marker' },
    { id: 'pen', label: 'Pen', icon: 'pen' },
    { id: 'calligraphy', label: 'Calligraphy Pen', icon: 'border_color' },
    { id: 'arrow', label: 'Arrow', icon: 'arrow_forward' },
    { id: 'line', label: 'Line', icon: 'show_chart' },
    { id: 'rectangle', label: 'Rectangle', icon: 'crop_square' },
    { id: 'circle', label: 'Circle', icon: 'circle' },
    { id: 'ellipse', label: 'Ellipse', icon: 'radio_button_unchecked' },
    { id: 'polygon', label: 'Polygon', icon: 'polyline' },
    { id: 'freehand', label: 'Freehand', icon: 'gesture' },
    { id: 'eraser', label: 'Eraser', icon: 'auto_fix_off' }
  ];

  constructor(private store: Store) {}

  ngOnInit(): void {}

  selectTool(toolId: string): void {
    const current = this.activeTool$;
    current.subscribe(id => {
      if (id === toolId) {
        this.store.dispatch(setActiveTool({ tool: null }));
        this.toolSelected.emit(null);
      } else {
        this.store.dispatch(setActiveTool({ tool: toolId as any }));
        this.toolSelected.emit(toolId);
      }
    }).unsubscribe();
  }

  setColor(color: string): void {
    this.store.dispatch(setActiveColor({ color }));
  }

  setOpacity(opacity: number): void {
    this.store.dispatch(setActiveOpacity({ opacity }));
  }

  setLineWidth(lineWidth: number): void {
    this.store.dispatch(setActiveLineWidth({ width: lineWidth }));
  }

  onUndo(): void {
    this.store.dispatch(undo());
  }

  onRedo(): void {
    this.store.dispatch(redo());
  }

  clearAll(): void {
    this.store.dispatch(clearPageDrawings({ pageNumber: 0 }));
  }
}
