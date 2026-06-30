import {
  Component, Input, Output, EventEmitter,
  ElementRef, HostListener, Renderer2, OnInit, OnDestroy
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { selectActiveTool, selectActiveColor, selectActiveOpacity, selectActiveLineWidth } from '../../../../core/store/reader/reader.selectors';

export interface AnnotationPoint {
  x: number;
  y: number;
}

export interface AnnotationDraft {
  id?: string;
  type: 'highlight' | 'underline' | 'strikethrough' | 'squiggly' |
        'arrow' | 'rectangle' | 'circle' | 'polygon' | 'cloud' |
        'freeText' | 'stickyNote' | 'stamp' | 'freehand' | 'line' | 'ellipse';
  points: AnnotationPoint[];
  color: string;
  opacity: number;
  lineWidth: number;
  fontSize?: number;
  fontFamily?: string;
  content?: string;
  completed: boolean;
  quads?: { x: number; y: number; width: number; height: number }[];
}

export type AnnotationState = 'idle' | 'drawing' | 'complete';

@Component({
  selector: 'df-annotation-overlay',
  standalone: false,
  template: `
    <div class="annotation-overlay"
      [style.width.px]="width" [style.height.px]="height"
      (mousedown)="onMouseDown($event)"
      (mousemove)="onMouseMove($event)"
      (mouseup)="onMouseUp($event)"
      (dblclick)="onDoubleClick($event)">

      <canvas #drawCanvas
        class="draw-canvas"
        [style.width.px]="width"
        [style.height.px]="height"
        [width]="width"
        [height]="height">
      </canvas>

      <div class="annotations-layer" #annotationsLayer>
        <div *ngFor="let ann of existingAnnotations; let i = index"
          class="annotation-item"
          [class.selected]="selectedId === ann.id"
          [class.locked]="ann.locked"
          [style.left.px]="ann.x || 0"
          [style.top.px]="ann.y || 0"
          [style.width.px]="ann.width || 60"
          [style.height.px]="ann.height || 60"
          (mousedown)="onAnnotationMouseDown($event, ann)"
          (mouseup)="onAnnotationSelect(ann)"
          (keydown.enter)="onAnnotationSelect(ann)"
          (keydown.delete)="onAnnotationDelete(ann)"
          tabindex="0"
          role="button">

          <ng-container [ngSwitch]="ann.type">
            <div *ngSwitchCase="'stickyNote'" class="sticky-marker"
              [style.background]="ann.color || '#ffeb3b'">
              <mat-icon class="note-icon">note</mat-icon>
            </div>
            <div *ngSwitchCase="'freeText'" class="free-text-display"
              [style.color]="ann.color"
              [style.font-size.px]="ann.fontSize || 14"
              [style.font-family]="ann.fontFamily || 'Helvetica'">
              {{ ann.content || '' }}
            </div>
            <div *ngSwitchCase="'stamp'" class="stamp-display">
              <span>{{ ann.content || 'STAMP' }}</span>
            </div>
          </ng-container>

          <div class="delete-handle" *ngIf="selectedId === ann.id && !ann.locked"
            (click)="onAnnotationDelete(ann); $event.stopPropagation()">
            <mat-icon>close</mat-icon>
          </div>
          <div class="resize-handle" *ngIf="selectedId === ann.id && !ann.locked"></div>
        </div>
      </div>

      <div class="drawing-cursor" *ngIf="state !== 'idle' && currentDraft"
        [style.left.px]="lastPoint?.x" [style.top.px]="lastPoint?.y">
      </div>

      <div class="free-text-input" *ngIf="showTextInput"
        [style.left.px]="textInputPos.x"
        [style.top.px]="textInputPos.y">
        <textarea #textArea [(ngModel)]="textInputValue"
          (keydown.enter)="confirmText($event)"
          (blur)="confirmText($event)"
          [style.color]="activeColor"
          [style.font-size.px]="activeFontSize"
          [style.font-family]="activeFontFamily"
          placeholder="Type here..."
          rows="2">
        </textarea>
      </div>
    </div>
  `,
  styles: [`
    :host {
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: auto;
      z-index: 10;
    }
    .annotation-overlay {
      position: relative;
      overflow: hidden;
    }
    .draw-canvas {
      position: absolute;
      top: 0;
      left: 0;
      cursor: crosshair;
      z-index: 1;
    }
    .annotations-layer {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 2;
      pointer-events: none;
    }
    .annotation-item {
      position: absolute;
      pointer-events: auto;
      cursor: pointer;
      outline: 2px solid transparent;
      transition: outline-color 0.15s;
    }
    .annotation-item.selected { outline-color: var(--primary, #1976d2); }
    .annotation-item.locked { cursor: default; }
    .sticky-marker {
      width: 36px;
      height: 36px;
      border-radius: 2px 0 12px 0;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 1px 4px rgba(0,0,0,0.2);
      transform: translate(-50%, -100%);
    }
    .note-icon { font-size: 20px; width: 20px; height: 20px; color: #333; }
    .free-text-display {
      padding: 4px;
      min-width: 40px;
      word-wrap: break-word;
    }
    .stamp-display {
      padding: 4px 12px;
      border: 2px solid var(--primary, #1976d2);
      border-radius: 4px;
      font-size: 14px;
      font-weight: 600;
      color: var(--primary, #1976d2);
      background: rgba(255,255,255,0.9);
      transform: translate(-50%, -50%);
      text-align: center;
    }
    .delete-handle {
      position: absolute;
      top: -12px;
      right: -12px;
      width: 24px;
      height: 24px;
      background: #f44336;
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 14px;
      z-index: 5;
      box-shadow: 0 1px 4px rgba(0,0,0,0.3);
    }
    .delete-handle mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .resize-handle {
      position: absolute;
      bottom: -6px;
      right: -6px;
      width: 12px;
      height: 12px;
      background: var(--primary, #1976d2);
      border: 2px solid #fff;
      border-radius: 2px;
      cursor: nwse-resize;
      z-index: 5;
    }
    .drawing-cursor {
      position: absolute;
      width: 8px;
      height: 8px;
      background: var(--primary, #1976d2);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 3;
    }
    .free-text-input {
      position: absolute;
      z-index: 20;
    }
    .free-text-input textarea {
      padding: 4px 6px;
      border: 1px dashed var(--primary, #1976d2);
      background: rgba(255,255,255,0.95);
      outline: none;
      resize: both;
      min-width: 100px;
      min-height: 30px;
      font-size: 14px;
      line-height: 1.3;
    }
  `]
})
export class AnnotationOverlayComponent implements OnInit, OnDestroy {
  @Input() width = 800;
  @Input() height = 1100;
  @Input() activeTool: string | null = null;
  @Input() activeColor = '#ffeb3b';
  @Input() opacity = 0.3;
  @Input() lineWidth = 2;
  @Input() activeFontSize = 14;
  @Input() activeFontFamily = 'Helvetica';
  @Input() existingAnnotations: any[] = [];

  @Output() annotationCreated = new EventEmitter<AnnotationDraft>();
  @Output() selectAnnotation = new EventEmitter<any>();
  @Output() deleteAnnotation = new EventEmitter<any>();

  state: AnnotationState = 'idle';
  currentDraft: AnnotationDraft | null = null;
  selectedId: string | null = null;
  lastPoint: AnnotationPoint | null = null;

  showTextInput = false;
  textInputValue = '';
  textInputPos = { x: 0, y: 0 };

  private drawing = false;
  private points: AnnotationPoint[] = [];
  private canvasEl!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private isDraggingAnnotation = false;
  private dragOffset = { x: 0, y: 0 };
  private currentAnnotation: any = null;
  private destroy$ = new Subject<void>();

  constructor(private el: ElementRef, private renderer: Renderer2, private store: Store) {}

  ngOnInit(): void {
    this.canvasEl = this.el.nativeElement.querySelector('canvas');
    this.ctx = this.canvasEl.getContext('2d')!;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('document:keydown.escape')
  cancelDrawing(): void {
    if (this.showTextInput) {
      this.showTextInput = false;
      this.textInputValue = '';
      return;
    }
    this.drawing = false;
    this.currentDraft = null;
    this.points = [];
    this.state = 'idle';
    this.clearCanvas();
  }

  @HostListener('document:keydown.delete')
  handleDelete(): void {
    if (this.selectedId) {
      const ann = this.existingAnnotations.find(a => a.id === this.selectedId);
      if (ann && !ann.locked) {
        this.deleteAnnotation.emit(ann);
        this.selectedId = null;
      }
    }
  }

  onMouseDown(event: MouseEvent): void {
    if (this.showTextInput) return;
    if (!this.activeTool) {
      this.deselectAnnotation();
      return;
    }

    const rect = this.canvasEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.drawing = true;
    this.points = [{ x, y }];
    this.lastPoint = { x, y };

    if (this.activeTool === 'freeText') {
      this.showTextInput = true;
      this.textInputPos = { x, y };
      this.textInputValue = '';
      this.drawing = false;
      return;
    }

    if (this.activeTool === 'stickyNote') {
      this.points = [{ x, y }];
      this.completeAnnotation();
      return;
    }

    if (this.activeTool === 'stamp') {
      this.points = [{ x, y }];
      this.completeAnnotation();
      return;
    }

    if (this.activeTool === 'polygon' || this.activeTool === 'cloud') {
      if (this.state === 'drawing') {
        this.points.push({ x, y });
        this.drawPreview();
        return;
      }
    }

    this.currentDraft = {
      type: this.activeTool as any,
      points: [],
      color: this.activeColor,
      opacity: this.opacity,
      lineWidth: this.lineWidth,
      fontSize: this.activeFontSize,
      fontFamily: this.activeFontFamily,
      completed: false
    };
    this.state = 'drawing';
  }

  onMouseMove(event: MouseEvent): void {
    if (this.isDraggingAnnotation && this.currentAnnotation) {
      const rect = this.canvasEl.getBoundingClientRect();
      const x = event.clientX - rect.left - this.dragOffset.x;
      const y = event.clientY - rect.top - this.dragOffset.y;
      this.currentAnnotation.x = x;
      this.currentAnnotation.y = y;
      return;
    }

    if (!this.drawing || !this.currentDraft) return;

    const rect = this.canvasEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    this.lastPoint = { x, y };

    if (this.activeTool === 'polygon' || this.activeTool === 'cloud') {
      this.drawPreview();
      return;
    }

    this.points.push({ x, y });
    this.currentDraft.points = [...this.points];
    this.drawPreview();
  }

  onMouseUp(_event: MouseEvent): void {
    this.isDraggingAnnotation = false;
    this.currentAnnotation = null;

    if (!this.drawing || !this.currentDraft) return;

    if (this.activeTool === 'polygon' || this.activeTool === 'cloud') {
      return;
    }

    if (this.points.length < 2) {
      this.drawing = false;
      this.currentDraft = null;
      this.state = 'idle';
      return;
    }

    this.completeAnnotation();
  }

  onDoubleClick(_event: MouseEvent): void {
    if (this.activeTool === 'polygon' || this.activeTool === 'cloud') {
      if (this.state === 'drawing' && this.points.length >= 3) {
        this.completeAnnotation();
      }
    }
  }

  onAnnotationMouseDown(event: MouseEvent, ann: any): void {
    if (ann.locked) return;
    event.stopPropagation();
    this.isDraggingAnnotation = true;
    this.currentAnnotation = ann;
    this.dragOffset = {
      x: event.offsetX,
      y: event.offsetY
    };
  }

  onAnnotationSelect(ann: any): void {
    this.selectedId = ann.id;
    this.selectAnnotation.emit(ann);
  }

  onAnnotationDelete(ann: any): void {
    if (ann.locked) return;
    this.deleteAnnotation.emit(ann);
    this.selectedId = null;
  }

  deselectAnnotation(): void {
    this.selectedId = null;
  }

  clearAll(): void {
    this.clearCanvas();
    this.drawing = false;
    this.currentDraft = null;
    this.points = [];
    this.state = 'idle';
    this.showTextInput = false;
  }

  confirmText(event: Event): void {
    event.preventDefault();
    if (!this.textInputValue.trim()) {
      this.showTextInput = false;
      return;
    }

    const draft: AnnotationDraft = {
      type: 'freeText',
      points: [this.textInputPos],
      color: this.activeColor,
      opacity: this.opacity,
      lineWidth: this.lineWidth,
      fontSize: this.activeFontSize,
      fontFamily: this.activeFontFamily,
      content: this.textInputValue,
      completed: true
    };
    this.annotationCreated.emit(draft);
    this.showTextInput = false;
    this.textInputValue = '';
  }

  private completeAnnotation(): void {
    if (!this.currentDraft && this.points.length === 0) return;

    const type = this.activeTool as AnnotationDraft['type'];
    let draft = this.currentDraft;

    if (!draft) {
      draft = {
        type,
        points: [...this.points],
        color: this.activeColor,
        opacity: this.opacity,
        lineWidth: this.lineWidth,
        fontSize: this.activeFontSize,
        fontFamily: this.activeFontFamily,
        completed: true
      };
    }

    if (type === 'rectangle' || type === 'circle' || type === 'ellipse' || type === 'highlight') {
      const start = this.points[0];
      const end = this.points[this.points.length - 1];
      draft.points = [
        { x: Math.min(start.x, end.x), y: Math.min(start.y, end.y) },
        { x: Math.max(start.x, end.x), y: Math.max(start.y, end.y) }
      ];
      draft.quads = [{
        x: Math.min(start.x, end.x),
        y: Math.min(start.y, end.y),
        width: Math.abs(end.x - start.x),
        height: Math.abs(end.y - start.y)
      }];
    }

    if (type === 'arrow' || type === 'line') {
      draft.points = [this.points[0], this.points[this.points.length - 1]];
    }

    if (type === 'freehand') {
      draft.points = [...this.points];
    }

    draft.completed = true;
    this.annotationCreated.emit(draft);
    this.currentDraft = null;
    this.points = [];
    this.drawing = false;
    this.state = 'idle';
    this.clearCanvas();
  }

  private drawPreview(): void {
    this.clearCanvas();

    if (!this.points || this.points.length < 2) return;

    const type = this.activeTool;

    this.ctx.strokeStyle = this.activeColor;
    this.ctx.fillStyle = this.activeColor;
    this.ctx.globalAlpha = this.opacity;
    this.ctx.lineWidth = this.lineWidth;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    if (type === 'highlight') {
      this.ctx.globalAlpha = 0.3;
      this.ctx.fillStyle = this.activeColor;
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      this.ctx.fillRect(
        Math.min(p1.x, last.x), Math.min(p1.y, last.y),
        Math.abs(last.x - p1.x), Math.abs(last.y - p1.y)
      );
      return;
    }

    if (type === 'underline') {
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, Math.max(p1.y, last.y) + 2);
      this.ctx.lineTo(last.x, Math.max(p1.y, last.y) + 2);
      this.ctx.stroke();
      return;
    }

    if (type === 'strikethrough') {
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      const midY = (p1.y + last.y) / 2;
      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, midY);
      this.ctx.lineTo(last.x, midY);
      this.ctx.stroke();
      return;
    }

    if (type === 'squiggly') {
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      const baseY = Math.max(p1.y, last.y) + 2;
      const xLen = Math.abs(last.x - p1.x);
      this.ctx.beginPath();
      const startX = Math.min(p1.x, last.x);
      for (let i = 0; i <= xLen; i += 3) {
        const x = startX + i;
        const y = baseY + (i % 6 < 3 ? 3 : -3);
        i === 0 ? this.ctx.moveTo(x, y) : this.ctx.lineTo(x, y);
      }
      this.ctx.stroke();
      return;
    }

    if (type === 'rectangle') {
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      this.ctx.globalAlpha = this.opacity * 0.2;
      this.ctx.fillRect(
        Math.min(p1.x, last.x), Math.min(p1.y, last.y),
        Math.abs(last.x - p1.x), Math.abs(last.y - p1.y)
      );
      this.ctx.globalAlpha = this.opacity;
      this.ctx.strokeRect(
        Math.min(p1.x, last.x), Math.min(p1.y, last.y),
        Math.abs(last.x - p1.x), Math.abs(last.y - p1.y)
      );
      return;
    }

    if (type === 'circle' || type === 'ellipse') {
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      const cx = (p1.x + last.x) / 2;
      const cy = (p1.y + last.y) / 2;
      const rx = Math.abs(last.x - p1.x) / 2;
      const ry = Math.abs(last.y - p1.y) / 2;
      this.ctx.beginPath();
      this.ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      this.ctx.globalAlpha = this.opacity * 0.2;
      this.ctx.fill();
      this.ctx.globalAlpha = this.opacity;
      this.ctx.stroke();
      return;
    }

    if (type === 'arrow') {
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, p1.y);
      this.ctx.lineTo(last.x, last.y);
      this.ctx.stroke();
      const angle = Math.atan2(last.y - p1.y, last.x - p1.x);
      const headLen = 10;
      this.ctx.beginPath();
      this.ctx.moveTo(last.x, last.y);
      this.ctx.lineTo(last.x - headLen * Math.cos(angle - Math.PI / 6), last.y - headLen * Math.sin(angle - Math.PI / 6));
      this.ctx.moveTo(last.x, last.y);
      this.ctx.lineTo(last.x - headLen * Math.cos(angle + Math.PI / 6), last.y - headLen * Math.sin(angle + Math.PI / 6));
      this.ctx.stroke();
      return;
    }

    if (type === 'line') {
      const p1 = this.points[0];
      const last = this.points[this.points.length - 1];
      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, p1.y);
      this.ctx.lineTo(last.x, last.y);
      this.ctx.stroke();
      return;
    }

    if (type === 'polygon' || type === 'cloud') {
      this.ctx.beginPath();
      this.ctx.moveTo(this.points[0].x, this.points[0].y);
      for (let i = 1; i < this.points.length; i++) {
        this.ctx.lineTo(this.points[i].x, this.points[i].y);
      }
      this.ctx.stroke();
      return;
    }

    this.ctx.beginPath();
    this.ctx.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      this.ctx.lineTo(this.points[i].x, this.points[i].y);
    }
    this.ctx.stroke();
  }

  private clearCanvas(): void {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
  }
}
