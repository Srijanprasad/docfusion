import {
  Component, ElementRef, ViewChild, ChangeDetectionStrategy,
  Output, EventEmitter, AfterViewInit, OnDestroy
} from '@angular/core';

@Component({
  selector: 'df-signature-pad',
  standalone: false,
  template: `
    <div class="signature-pad">
      <canvas #canvas class="canvas"
        (mousedown)="onMouseDown($event)"
        (mousemove)="onMouseMove($event)"
        (mouseup)="onMouseUp()"
        (mouseleave)="onMouseUp()">
      </canvas>
      <div class="actions">
        <button mat-button (click)="clear()">Clear</button>
        <button mat-raised-button color="primary" (click)="onSave()"
          [disabled]="!hasDrawing">Save</button>
        <button mat-button (click)="cancel.emit()">Cancel</button>
      </div>
    </div>
  `,
  styles: [`
    .signature-pad {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    .canvas {
      border: 2px dashed var(--border-color, #bdbdbd);
      border-radius: 8px;
      cursor: crosshair;
      width: 100%;
      height: 200px;
      touch-action: none;
    }
    .actions {
      display: flex;
      gap: 8px;
      justify-content: center;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SignaturePadComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  @Output() save = new EventEmitter<string>();
  @Output() cancel = new EventEmitter<void>();

  private ctx!: CanvasRenderingContext2D;
  private drawing = false;
  private _hasDrawing = false;
  private points: { x: number; y: number }[] = [];

  get hasDrawing(): boolean {
    return this._hasDrawing;
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.parentElement!.getBoundingClientRect();
    canvas.width = rect.width - 4;
    canvas.height = 200;

    this.ctx = canvas.getContext('2d')!;
    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 2;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
  }

  ngOnDestroy(): void {
    this.drawing = false;
  }

  onMouseDown(event: MouseEvent): void {
    this.drawing = true;
    const pos = this.getPosition(event);
    this.points = [pos];
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
  }

  onMouseMove(event: MouseEvent): void {
    if (!this.drawing) return;
    const pos = this.getPosition(event);
    this.points.push(pos);
    this.ctx.lineTo(pos.x, pos.y);
    this.ctx.stroke();
  }

  onMouseUp(): void {
    if (this.drawing) {
      this.drawing = false;
      this._hasDrawing = this.points.length > 1;
    }
  }

  clear(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.points = [];
    this._hasDrawing = false;
  }

  onSave(): void {
    if (!this._hasDrawing) return;
    const canvas = this.canvasRef.nativeElement;
    this.save.emit(canvas.toDataURL('image/png'));
  }

  private getPosition(event: MouseEvent): { x: number; y: number } {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }
}
