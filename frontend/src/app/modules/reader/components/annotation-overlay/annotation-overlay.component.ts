import {
  Component, Input, Output, EventEmitter,
  ElementRef, HostListener, Renderer2
} from '@angular/core';

export interface AnnotationPoint {
  x: number;
  y: number;
}

export interface AnnotationDraft {
  type: 'highlight' | 'underline' | 'strikethrough' | 'drawing' | 'shape' | 'text' | 'freehand';
  points: AnnotationPoint[];
  color: string;
  opacity: number;
  lineWidth: number;
  completed: boolean;
}

@Component({
  selector: 'df-annotation-overlay',
  standalone: false,
  template: `
    <canvas #overlayCanvas
      class="annotation-canvas"
      [style.width.px]="width"
      [style.height.px]="height"
      [width]="width"
      [height]="height"
      (mousedown)="onMouseDown($event)"
      (mousemove)="onMouseMove($event)"
      (mouseup)="onMouseUp($event)">
    </canvas>
    <div class="annotation-layer" *ngIf="existingAnnotations?.length">
      <div *ngFor="let ann of existingAnnotations"
        class="annotation-marker"
        [style.left.px]="ann.xPosition"
        [style.top.px]="ann.yPosition"
        (click)="selectAnnotation.emit(ann)">
        <mat-icon [style.color]="ann.color">note</mat-icon>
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
    .annotation-canvas {
      position: absolute;
      top: 0;
      left: 0;
      cursor: crosshair;
    }
    .annotation-layer {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .annotation-marker {
      position: absolute;
      pointer-events: auto;
      cursor: pointer;
      transform: translate(-50%, -100%);
    }
  `]
})
export class AnnotationOverlayComponent {
  @Input() width: number = 800;
  @Input() height: number = 1100;
  @Input() activeTool: string | null = null;
  @Input() activeColor: string = '#ffeb3b';
  @Input() opacity: number = 0.3;
  @Input() lineWidth: number = 2;
  @Input() existingAnnotations: any[] = [];

  @Output() annotationCreated = new EventEmitter<AnnotationDraft>();
  @Output() selectAnnotation = new EventEmitter<any>();

  private drawing = false;
  private points: AnnotationPoint[] = [];
  private currentDraft: AnnotationDraft | null = null;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  onMouseDown(event: MouseEvent): void {
    if (!this.activeTool) return;
    this.drawing = true;
    this.points = [{ x: event.offsetX, y: event.offsetY }];

    this.currentDraft = {
      type: this.activeTool as any,
      points: [],
      color: this.activeColor,
      opacity: this.opacity,
      lineWidth: this.lineWidth,
      completed: false
    };
  }

  onMouseMove(event: MouseEvent): void {
    if (!this.drawing || !this.currentDraft) return;

    this.points.push({ x: event.offsetX, y: event.offsetY });
    this.currentDraft.points = [...this.points];
    this.drawPreview();
  }

  onMouseUp(_event: MouseEvent): void {
    if (!this.drawing || !this.currentDraft) return;
    this.drawing = false;
    this.currentDraft.completed = true;
    this.annotationCreated.emit(this.currentDraft);
    this.currentDraft = null;
    this.points = [];
    this.clearCanvas();
  }

  private drawPreview(): void {
    const canvas = this.el.nativeElement.querySelector('canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    this.clearCanvas();

    if (!this.currentDraft || this.points.length < 2) return;

    ctx.strokeStyle = this.currentDraft.color;
    ctx.fillStyle = this.currentDraft.color;
    ctx.globalAlpha = this.currentDraft.opacity;
    ctx.lineWidth = this.currentDraft.lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      ctx.lineTo(this.points[i].x, this.points[i].y);
    }
    ctx.stroke();
  }

  private clearCanvas(): void {
    const canvas = this.el.nativeElement.querySelector('canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, this.width, this.height);
  }

  @HostListener('document:keydown.escape')
  cancelDrawing(): void {
    this.drawing = false;
    this.currentDraft = null;
    this.points = [];
    this.clearCanvas();
  }

  clearAll(): void {
    this.clearCanvas();
    this.drawing = false;
    this.currentDraft = null;
    this.points = [];
  }
}
