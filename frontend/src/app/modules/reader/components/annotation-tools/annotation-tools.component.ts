import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import {
  selectActiveTool, selectActiveColor, selectActiveOpacity,
  selectActiveLineWidth, selectActiveFontSize, selectActiveFontFamily
} from '../../../../core/store/reader/reader.selectors';
import {
  setActiveTool, setActiveColor, setActiveOpacity, setActiveLineWidth,
  setActiveFontSize, setActiveFontFamily, deleteAnnotation
} from '../../../../core/store/reader/reader.actions';

export interface AnnotationTool {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'df-annotation-tools',
  standalone: false,
  template: `
    <div class="annotation-palette" [class.minimized]="minimized">
      <div class="palette-header">
        <span class="palette-title">Annotation Tools</span>
        <button mat-icon-button (click)="minimized = !minimized" size="small" class="header-btn">
          <mat-icon>{{ minimized ? 'expand' : 'minimize' }}</mat-icon>
        </button>
      </div>

      <ng-container *ngIf="!minimized">
        <div class="palette-section tools-grid">
          <button *ngFor="let tool of annotationTools"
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
          <label class="section-label">Color</label>
          <div class="color-swatches">
            <button *ngFor="let c of presetColors" class="swatch"
              [style.background]="c"
              [class.selected]="(activeColor$ | async) === c"
              (click)="setColor(c)">
            </button>
            <input type="color" [value]="(activeColor$ | async) || '#ffeb3b'"
              (input)="setColor($event.target.value)" class="custom-color"
              matTooltip="Custom color">
          </div>
          <div class="color-hex" *ngIf="expandedColor">
            <input [value]="(activeColor$ | async) || '#ffeb3b'"
              (change)="setColor($event.target.value)" class="hex-input">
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
          <div class="slider-group">
            <span class="slider-label">Line width: {{ lineWidth$ | async }}px</span>
            <mat-slider min="1" max="20" step="1" discrete>
              <input matSliderThumb [value]="lineWidth$ | async" (valueChange)="setLineWidth($event)">
            </mat-slider>
          </div>
        </div>

        <div class="palette-section">
          <label class="section-label">Font</label>
          <div class="font-controls">
            <mat-select [value]="fontFamily$ | async" (selectionChange)="setFontFamily($event.value)"
              class="font-select">
              <mat-option value="Helvetica">Helvetica</mat-option>
              <mat-option value="Times New Roman">Times New Roman</mat-option>
              <mat-option value="Courier">Courier</mat-option>
              <mat-option value="Arial">Arial</mat-option>
              <mat-option value="Georgia">Georgia</mat-option>
            </mat-select>
            <mat-select [value]="fontSize$ | async" (selectionChange)="setFontSize($event.value)"
              class="font-size-select">
              <mat-option *ngFor="let s of fontSizes" [value]="s">{{ s }}pt</mat-option>
            </mat-select>
          </div>
        </div>

        <div class="palette-divider"></div>

        <div class="palette-actions">
          <button mat-icon-button (click)="locked = !locked"
            [class.active]="locked" matTooltip="Lock/Unlock" size="small">
            <mat-icon>{{ locked ? 'lock' : 'lock_open' }}</mat-icon>
          </button>
          <button mat-icon-button (click)="deleteSelected()" matTooltip="Delete selected" size="small">
            <mat-icon>delete</mat-icon>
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
    .annotation-palette {
      background: var(--surface-bg, #fff);
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.18);
      width: 200px;
      overflow: hidden;
      animation: fadeIn 0.2s ease;
    }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(-50%) scale(0.95); } to { opacity: 1; transform: translateY(-50%) scale(1); } }
    .palette-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: var(--accent, #7c4dff);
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
    .tool-btn.active { background: var(--accent, #7c4dff); color: #fff; border-color: var(--accent, #7c4dff); }
    .tool-btn mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .color-swatches { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
    .swatch {
      width: 20px; height: 20px; border-radius: 50%;
      border: 2px solid transparent; cursor: pointer;
      transition: all 0.15s; padding: 0;
    }
    .swatch:hover { transform: scale(1.15); }
    .swatch.selected { border-color: var(--text-primary, #333); }
    .custom-color { width: 24px; height: 24px; border: none; padding: 0; cursor: pointer; border-radius: 4px; }
    .color-hex { margin-top: 4px; }
    .hex-input {
      width: 80px; padding: 2px 6px; font-size: 11px;
      border: 1px solid var(--border-color, #e0e0e0); border-radius: 4px;
      outline: none; font-family: monospace;
    }
    .slider-group { display: flex; flex-direction: column; gap: 2px; }
    .slider-label { font-size: 11px; color: var(--text-secondary, #666); }
    .font-controls { display: flex; gap: 4px; }
    .font-select { flex: 1; }
    .font-size-select { width: 70px; }
    .palette-actions {
      display: flex;
      justify-content: center;
      gap: 4px;
      padding: 6px 12px;
    }
    .palette-actions .active { color: var(--accent, #7c4dff); }
  `]
})
export class AnnotationToolsComponent implements OnInit {
  @Output() toolSelected = new EventEmitter<string | null>();

  activeTool$: Observable<string | null> = this.store.select(selectActiveTool);
  activeColor$: Observable<string> = this.store.select(selectActiveColor);
  opacity$: Observable<number> = this.store.select(selectActiveOpacity);
  lineWidth$: Observable<number> = this.store.select(selectActiveLineWidth);
  fontSize$: Observable<number> = this.store.select(selectActiveFontSize);
  fontFamily$: Observable<string> = this.store.select(selectActiveFontFamily);

  minimized = false;
  locked = false;
  expandedColor = false;

  fontSizes = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48];

  presetColors = [
    '#ffeb3b', '#ffcc02', '#fdd835', '#fff176', '#4caf50', '#81c784',
    '#2196f3', '#64b5f6', '#f44336', '#e57373', '#ff9800', '#ffb74d',
    '#9c27b0', '#ce93d8', '#00bcd4', '#4dd0e1', '#795548', '#a1887f',
    '#607d8b', '#90a4ae', '#000000', '#ffffff'
  ];

  annotationTools: AnnotationTool[] = [
    { id: 'highlight', label: 'Highlight', icon: 'highlight' },
    { id: 'underline', label: 'Underline', icon: 'format_underline' },
    { id: 'strikethrough', label: 'Strikethrough', icon: 'format_strikethrough' },
    { id: 'squiggly', label: 'Squiggly', icon: 'format_underlined' },
    { id: 'arrow', label: 'Arrow', icon: 'arrow_forward' },
    { id: 'rectangle', label: 'Rectangle', icon: 'crop_square' },
    { id: 'circle', label: 'Circle', icon: 'circle' },
    { id: 'polygon', label: 'Polygon', icon: 'polyline' },
    { id: 'cloud', label: 'Cloud', icon: 'cloud' },
    { id: 'freeText', label: 'Free Text', icon: 'text_fields' },
    { id: 'stickyNote', label: 'Sticky Note', icon: 'sticky_note_2' },
    { id: 'stamp', label: 'Stamp', icon: 'stamp' }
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

  setFontSize(size: number): void {
    this.store.dispatch(setActiveFontSize({ size }));
  }

  setFontFamily(family: string): void {
    this.store.dispatch(setActiveFontFamily({ family }));
  }

  deleteSelected(): void {
    this.store.dispatch(deleteAnnotation({ id: '' }));
  }
}
