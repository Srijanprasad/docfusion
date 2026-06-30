import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject, fromEvent } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { selectCurrentPage, selectTotalPages, selectThumbnails, selectReadingProgress } from '../../../../core/store/reader/reader.selectors';
import { setCurrentPage } from '../../../../core/store/reader/reader.actions';

interface PageReorderEvent {
  pageNumber: number;
  newIndex: number;
}

@Component({
  selector: 'df-thumbnails-panel',
  standalone: false,
  template: `
    <div class="thumbnails-panel">
      <div class="panel-header">
        <span class="panel-title">Thumbnails</span>
        <div class="panel-actions">
          <span class="page-count">{{ totalPages$ | async }} pages</span>
          <button mat-icon-button (click)="scrollToCurrent()" matTooltip="Scroll to current page" size="small">
            <mat-icon>gps_fixed</mat-icon>
          </button>
        </div>
      </div>

      <div class="progress-bar-container" *ngIf="showProgress">
        <div class="progress-bar">
          <div class="progress-fill" [style.width.%]="(progress$ | async) || 0"></div>
        </div>
        <span class="progress-label">{{ progress$ | async }}%</span>
      </div>

      <div class="thumbnails-list" #thumbnailsList
        (scroll)="onScroll($event)">
        <div *ngFor="let page of pageRange; let i = index"
          class="thumbnail-item"
          [class.active]="page === (currentPage$ | async)"
          [class.dragging]="draggingPage === page"
          [attr.data-page]="page"
          draggable="true"
          (click)="goToPage(page)"
          (keydown.enter)="goToPage(page)"
          (keydown.space)="goToPage(page); $event.preventDefault()"
          (dragstart)="onDragStart($event, page)"
          (dragover)="onDragOver($event, i)"
          (drop)="onDrop($event, i)"
          (dragend)="onDragEnd($event)"
          (contextmenu)="onContextMenu($event, page)"
          tabindex="0"
          role="button">

          <div class="thumbnail-image">
            <img *ngIf="(thumbnails$ | async)?.[page]; else loadingTmpl"
              [src]="(thumbnails$ | async)?.[page]"
              [alt]="'Page ' + page"
              loading="lazy">
            <ng-template #loadingTmpl>
              <div class="thumb-placeholder">
                <mat-spinner diameter="16"></mat-spinner>
              </div>
            </ng-template>
          </div>

          <div class="thumbnail-label">
            <span class="page-num">{{ page }}</span>
          </div>

          <div class="active-indicator" *ngIf="page === (currentPage$ | async)"></div>
        </div>

        <div class="scroll-sentinel" #scrollSentinel></div>
      </div>

      <div class="context-menu-overlay" *ngIf="contextMenuVisible"
        [style.left.px]="contextMenuPos.x"
        [style.top.px]="contextMenuPos.y"
        (click)="hideContextMenu()">
        <div class="context-menu">
          <button class="context-item" (click)="insertPage(contextMenuPage); hideContextMenu()">
            <mat-icon>note_add</mat-icon> Insert page
          </button>
          <button class="context-item" (click)="deletePage(contextMenuPage); hideContextMenu()"
            [disabled]="totalPagesCount <= 1">
            <mat-icon>delete_outline</mat-icon> Delete page
          </button>
          <button class="context-item" (click)="rotatePage(contextMenuPage); hideContextMenu()">
            <mat-icon>rotate_right</mat-icon> Rotate
          </button>
          <button class="context-item" (click)="extractPage(contextMenuPage); hideContextMenu()">
            <mat-icon>file_copy</mat-icon> Extract
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .thumbnails-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--sidebar-bg, #fafafa);
      position: relative;
    }
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
    }
    .panel-title { font-size: 13px; font-weight: 500; }
    .panel-actions { display: flex; align-items: center; gap: 8px; }
    .page-count { font-size: 11px; color: var(--text-secondary, #666); }

    .progress-bar-container {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
    }
    .progress-bar {
      flex: 1;
      height: 4px;
      background: var(--border-color, #e0e0e0);
      border-radius: 2px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: var(--primary, #1976d2);
      border-radius: 2px;
      transition: width 0.3s ease;
    }
    .progress-label { font-size: 10px; color: var(--text-secondary, #666); min-width: 28px; text-align: right; }

    .thumbnails-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .thumbnail-item {
      position: relative;
      cursor: pointer;
      border: 2px solid transparent;
      border-radius: 6px;
      padding: 6px;
      transition: all 0.2s;
      background: var(--surface-bg, #fff);
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .thumbnail-item:hover { border-color: var(--primary-light, #bbdefb); box-shadow: 0 2px 8px rgba(0,0,0,0.12); }
    .thumbnail-item.active {
      border-color: var(--primary, #1976d2);
      box-shadow: 0 0 0 2px rgba(25,118,210,0.2);
    }
    .thumbnail-item.dragging { opacity: 0.5; }
    .thumbnail-image {
      aspect-ratio: 0.707;
      background: #f5f5f5;
      border-radius: 3px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .thumbnail-image img { width: 100%; height: 100%; object-fit: cover; }
    .thumb-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100px;
      width: 100%;
    }
    .thumbnail-label {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 4px;
    }
    .page-num {
      font-size: 11px;
      color: var(--text-secondary, #666);
      font-weight: 500;
    }
    .active-indicator {
      position: absolute;
      left: -2px;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 40px;
      background: var(--primary, #1976d2);
      border-radius: 0 3px 3px 0;
    }

    .context-menu-overlay {
      position: fixed;
      z-index: 1000;
    }
    .context-menu {
      background: var(--surface-bg, #fff);
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      padding: 4px 0;
      min-width: 160px;
      overflow: hidden;
    }
    .context-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 8px 16px;
      border: none;
      background: transparent;
      font-size: 13px;
      cursor: pointer;
      transition: background 0.1s;
      text-align: left;
      color: var(--text-primary, #333);
    }
    .context-item:hover { background: var(--hover-bg, rgba(0,0,0,0.05)); }
    .context-item:disabled { opacity: 0.4; cursor: not-allowed; }
    .context-item mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-secondary, #666); }

    .scroll-sentinel { height: 1px; }
  `]
})
export class ThumbnailsPanelComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() showProgress = true;
  @Input() pageRangeSize: number | null = null;

  @Output() pageSelected = new EventEmitter<number>();
  @Output() reorderPages = new EventEmitter<PageReorderEvent>();
  @Output() insertPage = new EventEmitter<number>();
  @Output() deletePageEvt = new EventEmitter<number>();
  @Output() rotatePageEvt = new EventEmitter<number>();
  @Output() extractPageEvt = new EventEmitter<number>();

  @ViewChild('thumbnailsList') thumbnailsList!: ElementRef<HTMLDivElement>;
  @ViewChild('scrollSentinel') scrollSentinel!: ElementRef<HTMLDivElement>;

  currentPage$: Observable<number> = this.store.select(selectCurrentPage);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);
  thumbnails$: Observable<Record<number, string>> = this.store.select(selectThumbnails);
  progress$: Observable<number> = this.store.select(selectReadingProgress);

  draggingPage: number | null = null;
  dragOverIndex = -1;
  contextMenuVisible = false;
  contextMenuPos = { x: 0, y: 0 };
  contextMenuPage = 1;
  totalPagesCount = 0;

  pageRange: number[] = [];

  private destroy$ = new Subject<void>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.totalPages$.pipe(takeUntil(this.destroy$)).subscribe(t => {
      this.totalPagesCount = t;
      this.buildPageRange();
    });
  }

  ngAfterViewInit(): void {
    fromEvent(this.thumbnailsList.nativeElement, 'scroll').pipe(
      debounceTime(100),
      takeUntil(this.destroy$)
    ).subscribe(() => this.checkInfiniteScroll());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildPageRange(): void {
    const total = this.totalPagesCount;
    const rangeSize = this.pageRangeSize || total;
    this.pageRange = Array.from({ length: Math.min(rangeSize, total) }, (_, i) => i + 1);
  }

  private checkInfiniteScroll(): void {
    const el = this.thumbnailsList?.nativeElement;
    if (!el) return;
    const threshold = 200;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
    if (atBottom && this.pageRange.length < this.totalPagesCount) {
      const currentLen = this.pageRange.length;
      const more = Math.min(10, this.totalPagesCount - currentLen);
      for (let i = 0; i < more; i++) {
        this.pageRange.push(currentLen + i + 1);
      }
    }
  }

  goToPage(page: number): void {
    this.store.dispatch(setCurrentPage({ page }));
    this.pageSelected.emit(page);
  }

  scrollToCurrent(): void {
    let current = 1;
    this.currentPage$.subscribe(p => current = p).unsubscribe();
    const el = document.querySelector(`.thumbnail-item[data-page="${current}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  onScroll(_event: Event): void {
    this.checkInfiniteScroll();
  }

  onDragStart(event: DragEvent, page: number): void {
    this.draggingPage = page;
    event.dataTransfer?.setData('text/plain', String(page));
    event.dataTransfer!.effectAllowed = 'move';
  }

  onDragOver(event: DragEvent, _index: number): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  onDrop(event: DragEvent, newIndex: number): void {
    event.preventDefault();
    if (this.draggingPage !== null) {
      this.reorderPages.emit({
        pageNumber: this.draggingPage,
        newIndex
      });
    }
    this.draggingPage = null;
  }

  onDragEnd(_event: DragEvent): void {
    this.draggingPage = null;
  }

  onContextMenu(event: MouseEvent, page: number): void {
    event.preventDefault();
    this.contextMenuPage = page;
    this.contextMenuPos = { x: event.clientX, y: event.clientY };
    this.contextMenuVisible = true;

    const hide = (e: MouseEvent) => {
      this.hideContextMenu();
      document.removeEventListener('click', hide);
    };
    setTimeout(() => document.addEventListener('click', hide), 0);
  }

  hideContextMenu(): void {
    this.contextMenuVisible = false;
  }

  onInsertPage(page: number): void {
    this.insertPage.emit(page);
  }

  onDeletePage(page: number): void {
    this.deletePageEvt.emit(page);
  }

  onRotatePage(page: number): void {
    this.rotatePageEvt.emit(page);
  }

  onExtractPage(page: number): void {
    this.extractPageEvt.emit(page);
  }
}
