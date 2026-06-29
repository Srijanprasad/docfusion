import {
  Component, ElementRef, ViewChild, Input, OnChanges,
  SimpleChanges, OnDestroy, AfterViewInit
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Subscription, fromEvent } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { selectPageImage, selectIsPageLoading, selectRotation, selectZoom } from '../../../../core/store/reader/reader.selectors';
import { loadPageImage } from '../../../../core/store/reader/reader.actions';

@Component({
  selector: 'df-document-canvas',
  standalone: false,
  template: `
    <div class="canvas-container" #container [style.transform]="transformStyle">
      <canvas #canvas
        [style.width.px]="canvasWidth"
        [style.height.px]="canvasHeight"
        [width]="canvasWidth"
        [height]="canvasHeight">
      </canvas>
      <div class="loading-overlay" *ngIf="loading">
        <mat-spinner diameter="24"></mat-spinner>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; position: relative; overflow: hidden; }
    .canvas-container {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100%;
      transition: transform 0.2s ease;
    }
    canvas {
      display: block;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      background: white;
    }
    .loading-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255,255,255,0.6);
    }
  `]
})
export class DocumentCanvasComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() filePath!: string;
  @Input() pageNumber!: number;
  @Input() scale: number = 1;
  @Input() rotation: number = 0;
  @Input() maxWidth: number = 800;

  @ViewChild('canvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('container', { static: true }) container!: ElementRef<HTMLDivElement>;

  canvasWidth = 0;
  canvasHeight = 0;
  loading = true;
  transformStyle = '';

  private imageUrl: string | null = null;
  private subs: Subscription[] = [];

  constructor(private store: Store) {}

  ngAfterViewInit(): void {
    const resize$ = fromEvent(window, 'resize').pipe(debounceTime(200), distinctUntilChanged());
    this.subs.push(resize$.subscribe(() => this.loadImage()));
    this.loadImage();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pageNumber'] || changes['scale'] || changes['filePath'] || changes['rotation']) {
      this.loadImage();
    }
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    if (this.imageUrl) URL.revokeObjectURL(this.imageUrl);
  }

  private loadImage(): void {
    if (!this.filePath || !this.pageNumber) return;

    this.loading = true;
    this.store.dispatch(loadPageImage({
      filePath: this.filePath,
      pageNumber: this.pageNumber,
      scale: this.scale
    }));

    const imgSub = this.store.select(selectPageImage(this.pageNumber)).subscribe(url => {
      if (url) {
        this.imageUrl = url;
        this.renderToCanvas(url);
      }
    });
    const loadingSub = this.store.select(selectIsPageLoading(this.pageNumber)).subscribe(loading => {
      this.loading = loading;
    });

    this.subs.push(imgSub, loadingSub);
  }

  private renderToCanvas(url: string): void {
    const img = new Image();
    img.onload = () => {
      const ctx = this.canvas.nativeElement.getContext('2d')!;
      const containerWidth = this.container.nativeElement.clientWidth || this.maxWidth;

      let displayWidth = img.width;
      let displayHeight = img.height;

      if (displayWidth > containerWidth) {
        const ratio = containerWidth / displayWidth;
        displayWidth = containerWidth;
        displayHeight = img.height * ratio;
      }

      this.canvasWidth = displayWidth;
      this.canvasHeight = displayHeight;

      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      ctx.drawImage(img, 0, 0, this.canvasWidth, this.canvasHeight);
      this.loading = false;
    };
    img.onerror = () => { this.loading = false; };
    img.src = url;
  }
}
