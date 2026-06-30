import {
  Component, ElementRef, ViewChild, Input, Output, EventEmitter,
  OnChanges, SimpleChanges, OnDestroy, AfterViewInit, HostListener
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription, fromEvent } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { selectPageImage, selectIsPageLoading } from '../../../../core/store/reader/reader.selectors';
import { renderPage } from '../../../../core/store/reader/reader.actions';

@Component({
  selector: 'df-document-canvas',
  standalone: false,
  template: `
    <div class="canvas-wrapper" #wrapper
      [style.width.px]="containerWidth"
      [style.height.px]="containerHeight"
      (wheel)="onWheel($event)"
      (mousedown)="onMouseDown($event)"
      (mousemove)="onMouseMove($event)"
      (mouseup)="onMouseUp($event)"
      (touchstart)="onTouchStart($event)"
      (touchmove)="onTouchMove($event)"
      (touchend)="onTouchEnd($event)">

      <div class="canvas-transform" [style.transform]="transformStyle">
        <canvas #canvas
          [style.width.px]="canvasWidth"
          [style.height.px]="canvasHeight"
          [width]="canvasWidth"
          [height]="canvasHeight">
        </canvas>

        <div class="annotation-layer" #annotationLayer
          [style.width.px]="canvasWidth"
          [style.height.px]="canvasHeight">
        </div>
      </div>

      <div class="loading-overlay" *ngIf="loading">
        <mat-spinner diameter="32"></mat-spinner>
        <span class="loading-text">Rendering page...</span>
      </div>

      <div class="error-overlay" *ngIf="error">
        <mat-icon class="error-icon">error_outline</mat-icon>
        <span class="error-text">Failed to render page</span>
        <button mat-button (click)="retryLoad()" class="retry-btn">Retry</button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; position: relative; overflow: hidden; }
    .canvas-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 200px;
      user-select: none;
    }
    .canvas-transform {
      position: relative;
      transition: transform 0.2s ease;
      transform-origin: center center;
      box-shadow: 0 2px 12px rgba(0,0,0,0.12);
      background: var(--page-bg, #fff);
    }
    canvas {
      display: block;
      background: var(--page-bg, #fff);
    }
    .annotation-layer {
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 2;
    }
    .loading-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: rgba(255,255,255,0.75);
      z-index: 5;
    }
    .loading-text { font-size: 13px; color: var(--text-secondary, #666); }
    .error-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: rgba(255,255,255,0.85);
      z-index: 5;
    }
    .error-icon { font-size: 40px; width: 40px; height: 40px; color: #f44336; }
    .error-text { font-size: 14px; color: var(--text-secondary, #666); }
    .retry-btn { margin-top: 4px; }
  `]
})
export class DocumentCanvasComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() filePath!: string;
  @Input() pageNumber!: number;
  @Input() scale = 1;
  @Input() rotation = 0;
  @Input() readingMode = 'normal';
  @Input() maxWidth = 800;

  @Output() pageRendered = new EventEmitter<{ pageNumber: number; width: number; height: number }>();
  @Output() textSelected = new EventEmitter<{ text: string; bounds: DOMRect }>();
  @Output() annotationClicked = new EventEmitter<any>();

  @ViewChild('canvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('wrapper', { static: true }) wrapper!: ElementRef<HTMLDivElement>;
  @ViewChild('annotationLayer', { static: true }) annotationLayer!: ElementRef<HTMLDivElement>;

  canvasWidth = 0;
  canvasHeight = 0;
  containerWidth = 0;
  containerHeight = 0;
  loading = true;
  error = false;
  transformStyle = '';

  private imageUrl: string | null = null;
  private subs: Subscription[] = [];
  private isDragging = false;
  private dragStart = { x: 0, y: 0 };
  private selectionStart: { x: number; y: number } | null = null;
  private selectionDiv: HTMLDivElement | null = null;

  constructor(private store: Store) {}

  ngAfterViewInit(): void {
    const resize$ = fromEvent(window, 'resize').pipe(debounceTime(200), distinctUntilChanged());
    this.subs.push(resize$.subscribe(() => this.loadImage()));
    this.loadImage();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pageNumber'] || changes['scale'] || changes['filePath'] || changes['rotation'] || changes['readingMode']) {
      this.error = false;
      this.loadImage();
    }
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    if (this.imageUrl) URL.revokeObjectURL(this.imageUrl);
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key === 'c' && this.selectionDiv) {
      const text = this.selectionDiv.textContent || '';
      if (text) navigator.clipboard.writeText(text);
    }
  }

  onWheel(event: WheelEvent): void {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
    }
  }

  onMouseDown(event: MouseEvent): void {
    this.isDragging = true;
    this.dragStart = { x: event.clientX, y: event.clientY };
    this.selectionStart = { x: event.offsetX, y: event.offsetY };
  }

  onMouseMove(event: MouseEvent): void {
    if (!this.isDragging || !this.selectionStart) return;
    this.showSelectionRect(this.selectionStart.x, this.selectionStart.y, event.offsetX, event.offsetY);
  }

  onMouseUp(event: MouseEvent): void {
    if (!this.isDragging || !this.selectionStart) return;
    this.isDragging = false;

    const dx = Math.abs(event.offsetX - this.selectionStart.x);
    const dy = Math.abs(event.offsetY - this.selectionStart.y);

    if (dx < 5 && dy < 5) {
      this.clearSelection();
      return;
    }

    this.clearSelection();
    this.textSelected.emit({
      text: '[Selected region]',
      bounds: new DOMRect(
        Math.min(this.selectionStart.x, event.offsetX),
        Math.min(this.selectionStart.y, event.offsetY),
        dx, dy
      )
    });
    this.selectionStart = null;
  }

  onTouchStart(event: TouchEvent): void {
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      this.isDragging = true;
      this.dragStart = { x: touch.clientX, y: touch.clientY };
    }
  }

  onTouchMove(event: TouchEvent): void {
    if (event.touches.length === 1 && this.isDragging) {
      event.preventDefault();
    }
  }

  onTouchEnd(_event: TouchEvent): void {
    this.isDragging = false;
  }

  private showSelectionRect(x1: number, y1: number, x2: number, y2: number): void {
    this.clearSelection();
    const div = document.createElement('div');
    div.className = 'selection-rect';
    div.style.cssText = `
      position: absolute;
      left: ${Math.min(x1, x2)}px;
      top: ${Math.min(y1, y2)}px;
      width: ${Math.abs(x2 - x1)}px;
      height: ${Math.abs(y2 - y1)}px;
      background: rgba(25, 118, 210, 0.15);
      border: 1px solid rgba(25, 118, 210, 0.5);
      pointer-events: none;
      z-index: 10;
    `;
    this.annotationLayer.nativeElement.appendChild(div);
    this.selectionDiv = div;
  }

  private clearSelection(): void {
    if (this.selectionDiv && this.selectionDiv.parentNode) {
      this.selectionDiv.parentNode.removeChild(this.selectionDiv);
    }
    this.selectionDiv = null;
  }

  private loadImage(): void {
    if (!this.filePath || !this.pageNumber) return;

    this.loading = true;
    this.error = false;
    const currentPage = this.pageNumber;

    this.store.dispatch(renderPage({
      filePath: this.filePath,
      pageNumber: this.pageNumber,
      scale: this.scale
    }));

    const imgSub = this.store.select(selectPageImage(this.pageNumber)).subscribe(url => {
      if (url && this.pageNumber === currentPage) {
        this.imageUrl = url;
        this.renderToCanvas(url);
      }
    });
    const loadingSub = this.store.select(selectIsPageLoading(this.pageNumber)).subscribe(loading => {
      if (this.pageNumber === currentPage) this.loading = loading;
    });

    this.subs.push(imgSub, loadingSub);
  }

  private renderToCanvas(url: string): void {
    const img = new Image();
    img.onload = () => {
      const ctx = this.canvas.nativeElement.getContext('2d')!;
      const containerW = this.wrapper.nativeElement.clientWidth || this.maxWidth;

      let displayW = img.width;
      let displayH = img.height;

      if (displayW > containerW) {
        const ratio = containerW / displayW;
        displayW = containerW;
        displayH = img.height * ratio;
      }

      this.canvasWidth = Math.round(displayW);
      this.canvasHeight = Math.round(displayH);
      this.containerWidth = this.canvasWidth;
      this.containerHeight = this.canvasHeight;

      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      ctx.drawImage(img, 0, 0, this.canvasWidth, this.canvasHeight);

      this.applyReadingModeFilter(ctx);
      this.applyRotation();
      this.error = false;
      this.loading = false;

      this.pageRendered.emit({
        pageNumber: this.pageNumber,
        width: this.canvasWidth,
        height: this.canvasHeight
      });
    };
    img.onerror = () => {
      this.loading = false;
      this.error = true;
    };
    img.src = url;
  }

  private applyReadingModeFilter(ctx: CanvasRenderingContext2D): void {
    const imageData = ctx.getImageData(0, 0, this.canvasWidth, this.canvasHeight);
    const data = imageData.data;

    switch (this.readingMode) {
      case 'dark':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255 - data[i];
          data[i + 1] = 255 - data[i + 1];
          data[i + 2] = 255 - data[i + 2];
        }
        break;
      case 'sepia':
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
          data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
          data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
        }
        break;
      case 'high-contrast':
        for (let i = 0; i < data.length; i += 4) {
          const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          const val = gray > 128 ? 255 : 0;
          data[i] = val;
          data[i + 1] = val;
          data[i + 2] = val;
        }
        break;
      case 'night':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255 - data[i];
          data[i + 1] = 255 - data[i + 1];
          data[i + 2] = 255 - data[i + 2];
        }
        break;
    }
    ctx.putImageData(imageData, 0, 0);
  }

  private applyRotation(): void {
    const transforms: string[] = [];
    if (this.rotation) {
      transforms.push(`rotate(${this.rotation}deg)`);
    }
    this.transformStyle = transforms.join(' ');
  }

  retryLoad(): void {
    this.error = false;
    this.loadImage();
  }
}
