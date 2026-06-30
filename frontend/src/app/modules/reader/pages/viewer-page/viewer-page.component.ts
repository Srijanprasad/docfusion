import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostListener, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { MatDialog } from '@angular/material/dialog';
import { Observable, Subscription, combineLatest, fromEvent, Subject, animationFrameScheduler } from 'rxjs';
import { filter, debounceTime, throttleTime, takeUntil } from 'rxjs/operators';
import {
  selectCurrentPage, selectTotalPages, selectZoom, selectRotation,
  selectViewMode, selectReadingMode, selectSidebarOpen, selectSidebarWidth,
   selectFullscreen, selectDocumentId, selectLoading, selectFilePath,
  selectError, selectSearchOpen, selectActiveTool, selectActiveColor,
  selectActiveOpacity, selectActiveLineWidth, selectPageRange,
  selectSelectedAnnotation, selectCanUndo, selectCanRedo,
  selectScrollPosition, selectWindowSize, selectComments, selectAnnotations,
  selectCurrentPageAnnotations, selectBookmarks, selectDarkMode,
  selectSepiaMode, selectHighContrast, selectNightMode
} from '../../../../core/store/reader/reader.selectors';
import {
  closeDocument, setCurrentPage, loadThumbnails, openDocument,
  loadSmartResumeData, startReadingSession, startOver, resumeFromPage,
  hideResumeDialog, setZoom, zoomIn, zoomOut, setSidebarTab, setFullscreen,
  setScrollPosition, undo, redo, setActiveTool, setViewMode, setReadingMode,
  rotateClockwise, rotateCounterClockwise, navigateBack, navigateForward,
  toggleSidebar, openSearch, saveDocument, setActiveColor
} from '../../../../core/store/reader/reader.actions';
import { ViewerService } from '../../services/viewer.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  selector: 'df-viewer-page',
  standalone: false,
  template: `
    <div class="viewer-container"
      [class.fullscreen]="fullscreen$ | async"
      [class.dark-mode]="(readingMode$ | async) === 'dark' || (readingMode$ | async) === 'night'"
      [class.sepia-mode]="(readingMode$ | async) === 'sepia'"
      [class.high-contrast]="(readingMode$ | async) === 'high-contrast'"
      [class.night-mode]="(readingMode$ | async) === 'night'"
      (drop)="onFileDrop($event)"
      (dragover)="onDragOver($event)">

      <df-viewer-toolbar
        [documentId]="(documentId$ | async) || ''">
      </df-viewer-toolbar>

      <df-search-bar *ngIf="searchOpen$ | async"></df-search-bar>

      <div class="drag-overlay" *ngIf="isDraggingFile">
        <mat-icon class="drag-icon">file_present</mat-icon>
        <span class="drag-text">Drop PDF to open</span>
      </div>

      <div class="viewer-body">
        <df-viewer-sidebar
          *ngIf="sidebarOpen$ | async"
          [style.width.px]="sidebarWidth$ | async"
          [bookmarks]="bookmarks"
          [annotations]="annotations"
          [comments]="comments"
          [searchResults]="searchResults"
          (addBookmark)="openAddBookmarkDialog()"
          (deleteBookmark)="onDeleteBookmark($event)"
          (selectAnnotation)="onSelectAnnotation($event)">
        </df-viewer-sidebar>

        <div class="sidebar-resize-handle" *ngIf="sidebarOpen$ | async"
          (mousedown)="startSidebarResize($event)"></div>

        <div class="viewer-main" #viewerMain
          (scroll)="onScroll($event)"
          (wheel)="onMouseWheel($event)">

          <div class="pages-container"
            [style.background-color]="pageBackground$ | async">

            <ng-container [ngSwitch]="viewMode$ | async">

              <div *ngSwitchCase="'single'" class="single-page-wrapper">
                <df-document-canvas
                  [filePath]="(filePath$ | async) || ''"
                  [pageNumber]="(currentPage$ | async) || 1"
                  [scale]="(zoom$ | async) || 1"
                  [rotation]="(rotation$ | async) || 0"
                  [readingMode]="(readingMode$ | async) || 'normal'"
                  [maxWidth]="getMaxWidth()"
                  (pageRendered)="onPageRendered($event)"
                  (textSelected)="onTextSelected($event)">
                </df-document-canvas>
                <df-annotation-overlay
                  *ngIf="(activeTool$ | async)"
                  [width]="getCanvasWidth()"
                  [height]="getCanvasHeight()"
                  [activeTool]="activeTool$ | async"
                  [activeColor]="(activeColor$ | async) || '#ffeb3b'"
                  [opacity]="(activeOpacity$ | async) || 0.3"
                  [lineWidth]="(activeLineWidth$ | async) || 2"
                  [activeFontSize]="14"
                  [activeFontFamily]="'Helvetica'"
                  [existingAnnotations]="currentPageAnnotations"
                  (annotationCreated)="onAnnotationCreated($event)"
                  (selectAnnotation)="onSelectAnnotation($event)"
                  (deleteAnnotation)="onDeleteAnnotation($event)">
                </df-annotation-overlay>
              </div>

              <div *ngSwitchCase="'continuous'" class="continuous-mode">
                <div *ngFor="let page of visiblePages" class="continuous-page"
                  [id]="'page-' + page">
                  <df-document-canvas
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="page"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [readingMode]="(readingMode$ | async) || 'normal'"
                    [maxWidth]="getMaxWidth()">
                  </df-document-canvas>
                </div>
              </div>

              <div *ngSwitchCase="'facing'" class="facing-mode">
                <div *ngFor="let pair of facingPairs" class="page-pair">
                  <df-document-canvas *ngIf="pair.left"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.left"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [readingMode]="(readingMode$ | async) || 'normal'"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                  <df-document-canvas *ngIf="pair.right"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.right"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [readingMode]="(readingMode$ | async) || 'normal'"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                </div>
              </div>

              <div *ngSwitchCase="'cover-facing'" class="facing-mode book-mode">
                <div *ngFor="let pair of coverFacingPairs" class="page-pair">
                  <df-document-canvas *ngIf="pair.left"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.left"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [readingMode]="(readingMode$ | async) || 'normal'"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                  <df-document-canvas *ngIf="pair.right"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.right"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [readingMode]="(readingMode$ | async) || 'normal'"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                </div>
              </div>

            </ng-container>

            <div class="loading-shimmer" *ngIf="loading$ | async">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading document...</span>
            </div>

            <div class="error-state" *ngIf="error$ | async as err">
              <mat-icon>error_outline</mat-icon>
              <h3>Failed to load document</h3>
              <p>{{ err }}</p>
              <button mat-raised-button color="primary" (click)="retryLoad()">Retry</button>
            </div>
          </div>
        </div>

        <div class="right-sidebar" *ngIf="commentsPanelOpen">
          <div class="right-sidebar-header">
            <span>Comments</span>
            <button mat-icon-button (click)="commentsPanelOpen = false" size="small">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <df-comment-panel
            [comments]="comments"
            [documentId]="(documentId$ | async) || ''"
            (commentAdded)="onCommentAdded($event)"
            (commentResolved)="onCommentResolved($event)"
            (commentDeleted)="onCommentDeleted($event)">
          </df-comment-panel>
        </div>
      </div>

      <div class="viewer-status">
        <span class="status-section left">
          <span>Page {{ currentPage$ | async }} of {{ totalPages$ | async }}</span>
        </span>
        <span class="status-section center">
          <span class="zoom-display">{{ (zoom$ | async) | percent:'1.0-0' }}</span>
          <span *ngIf="activeTool$ | async as tool" class="tool-indicator">
            Tool: {{ tool }}
            <button mat-icon-button (click)="clearActiveTool()" size="small">
              <mat-icon>close</mat-icon>
            </button>
          </span>
          <span *ngIf="selectedText" class="selection-info">
            {{ selectedText.length }} chars selected
          </span>
        </span>
        <span class="status-section right">
          <span *ngIf="(canUndo$ | async) || (canRedo$ | async)" class="undo-redo-info">
            <button mat-icon-button (click)="onUndo()" [disabled]="(canUndo$ | async) === false"
              matTooltip="Undo (Ctrl+Z)" size="small">
              <mat-icon>undo</mat-icon>
            </button>
            <button mat-icon-button (click)="onRedo()" [disabled]="(canRedo$ | async) === false"
              matTooltip="Redo (Ctrl+Y)" size="small">
              <mat-icon>redo</mat-icon>
            </button>
          </span>
        </span>
      </div>

      <df-drawing-tools *ngIf="showDrawingTools"
        (toolSelected)="onToolSelected($event)">
      </df-drawing-tools>

      <df-annotation-tools *ngIf="showAnnotationTools"
        (toolSelected)="onToolSelected($event)">
      </df-annotation-tools>

      <df-page-navigator *ngIf="showFloatingNavigator" [floating]="true">
      </df-page-navigator>

      <div class="context-menu" *ngIf="contextMenu.visible"
        [style.left.px]="contextMenu.x"
        [style.top.px]="contextMenu.y">
        <button class="context-item" (click)="contextMenuAction('copy')">
          <mat-icon>content_copy</mat-icon> Copy
        </button>
        <button class="context-item" (click)="contextMenuAction('paste')">
          <mat-icon>content_paste</mat-icon> Paste
        </button>
        <mat-divider></mat-divider>
        <button class="context-item" (click)="contextMenuAction('highlight')">
          <mat-icon>highlight</mat-icon> Highlight
        </button>
        <button class="context-item" (click)="contextMenuAction('comment')">
          <mat-icon>comment</mat-icon> Add Comment
        </button>
        <mat-divider></mat-divider>
        <button class="context-item" (click)="contextMenuAction('print')">
          <mat-icon>print</mat-icon> Print
        </button>
      </div>
    </div>
  `,
  styles: [`
    .viewer-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: var(--viewer-bg, #e8e8e8);
      position: relative;
      overflow: hidden;
      transition: background 0.3s ease;
    }
    .viewer-container.fullscreen { position: fixed; inset: 0; z-index: 1000; }
    .viewer-container.dark-mode {
      --viewer-bg: #1a1a2e;
      --toolbar-bg: #16213e;
      --sidebar-bg: #0f3460;
      --surface-bg: #1a1a2e;
      --text-primary: #e0e0e0;
      --text-secondary: #a0a0a0;
      --border-color: #2a2a4a;
      --page-bg: #2a2a3a;
    }
    .viewer-container.sepia-mode {
      --viewer-bg: #f5e6c8;
      --page-bg: #f8f0dc;
    }
    .viewer-container.high-contrast {
      --viewer-bg: #000;
      --page-bg: #fff;
      --text-primary: #fff;
      --text-secondary: #ccc;
      --border-color: #fff;
    }
    .viewer-container.night-mode {
      --viewer-bg: #0a0a1a;
      --toolbar-bg: #111;
      --sidebar-bg: #0d0d1a;
      --surface-bg: #111;
      --text-primary: #888;
      --text-secondary: #666;
      --border-color: #1a1a2a;
      --page-bg: #1a1a2a;
    }

    .viewer-body {
      display: flex;
      flex: 1;
      overflow: hidden;
      position: relative;
    }

    .sidebar-resize-handle {
      width: 4px;
      cursor: col-resize;
      background: transparent;
      transition: background 0.2s;
      z-index: 20;
      flex-shrink: 0;
    }
    .sidebar-resize-handle:hover,
    .sidebar-resize-handle:active { background: var(--primary, #1976d2); }

    .viewer-main {
      flex: 1;
      overflow: auto;
      display: flex;
      justify-content: center;
      position: relative;
    }
    .pages-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      gap: 12px;
      min-height: 100%;
      width: 100%;
      transition: background-color 0.3s ease;
    }
    .single-page-wrapper {
      position: relative;
      display: inline-block;
    }
    .continuous-mode {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      width: 100%;
      max-width: 900px;
    }
    .continuous-page { width: 100%; }
    .facing-mode {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      width: 100%;
    }
    .book-mode .page-pair:first-child { justify-content: center; }
    .page-pair {
      display: flex;
      gap: 12px;
      justify-content: center;
      width: 100%;
    }

    .drag-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      background: rgba(25,118,210,0.08);
      z-index: 200;
      animation: fadeIn 0.2s ease;
    }
    .drag-icon { font-size: 64px; width: 64px; height: 64px; color: var(--primary, #1976d2); }
    .drag-text { font-size: 18px; color: var(--primary, #1976d2); font-weight: 500; }

    .loading-shimmer {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 60px;
      color: var(--text-secondary, #666);
      font-size: 14px;
    }
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 60px;
      color: var(--text-secondary, #666);
      text-align: center;
    }
    .error-state mat-icon { font-size: 48px; width: 48px; height: 48px; color: #f44336; }
    .error-state h3 { font-size: 18px; margin: 0; }
    .error-state p { font-size: 14px; margin: 0; }

    .right-sidebar {
      width: 320px;
      border-left: 1px solid var(--border-color, #e0e0e0);
      background: var(--surface-bg, #fff);
      display: flex;
      flex-direction: column;
      animation: slideInRight 0.2s ease;
    }
    @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
    .right-sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      font-size: 13px;
      font-weight: 500;
    }

    .viewer-status {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2px 16px;
      font-size: 12px;
      color: var(--text-secondary, #666);
      background: var(--status-bg, #f5f5f5);
      border-top: 1px solid var(--border-color, #e0e0e0);
      min-height: 28px;
      user-select: none;
    }
    .status-section {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .status-section.left { flex: 1; }
    .status-section.center {
      flex: 2;
      justify-content: center;
    }
    .status-section.right {
      flex: 1;
      justify-content: flex-end;
    }
    .zoom-display { font-variant-numeric: tabular-nums; }
    .tool-indicator {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 1px 8px;
      background: var(--primary, #1976d2);
      color: #fff;
      border-radius: 12px;
      font-size: 11px;
    }
    .tool-indicator button { color: #fff; width: 18px; height: 18px; line-height: 18px; }
    .tool-indicator mat-icon { font-size: 14px; width: 14px; height: 14px; line-height: 14px; }
    .selection-info { font-style: italic; color: var(--primary, #1976d2); }
    .undo-redo-info { display: flex; gap: 2px; }

    .context-menu {
      position: fixed;
      z-index: 1000;
      background: var(--surface-bg, #fff);
      border-radius: 8px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.2);
      padding: 4px 0;
      min-width: 180px;
      overflow: hidden;
      animation: fadeIn 0.1s ease;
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
    .context-item mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-secondary, #666); }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15); border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.25); }
  `]
})
export class ViewerPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('viewerMain') viewerMain!: ElementRef<HTMLDivElement>;

  currentPage$: Observable<number> = this.store.select(selectCurrentPage);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);
  zoom$: Observable<number> = this.store.select(selectZoom);
  rotation$: Observable<number> = this.store.select(selectRotation);
  viewMode$: Observable<string> = this.store.select(selectViewMode);
  readingMode$: Observable<string> = this.store.select(selectReadingMode);
  sidebarOpen$: Observable<boolean> = this.store.select(selectSidebarOpen);
  sidebarWidth$: Observable<number> = this.store.select(selectSidebarWidth);
  fullscreen$: Observable<boolean> = this.store.select(selectFullscreen);
  documentId$: Observable<string | null> = this.store.select(selectDocumentId);
  filePath$: Observable<string | null> = this.store.select(selectFilePath);
  loading$: Observable<boolean> = this.store.select(selectLoading);
  error$: Observable<string | null> = this.store.select(selectError);
  searchOpen$: Observable<boolean> = this.store.select(selectSearchOpen);
  activeTool$: Observable<string | null> = this.store.select(selectActiveTool);
  activeColor$: Observable<string> = this.store.select(selectActiveColor);
  activeOpacity$: Observable<number> = this.store.select(selectActiveOpacity);
  activeLineWidth$: Observable<number> = this.store.select(selectActiveLineWidth);
  pageRange$: Observable<number[]> = this.store.select(selectPageRange);
  canUndo$: Observable<boolean> = this.store.select(selectCanUndo);
  canRedo$: Observable<boolean> = this.store.select(selectCanRedo);

  pageBackground$: Observable<string> = this.store.select(selectReadingMode).pipe(
    filter(mode => !!mode)
  );
  darkMode$: Observable<boolean> = this.store.select(selectDarkMode);
  sepiaMode$: Observable<boolean> = this.store.select(selectSepiaMode);
  highContrast$: Observable<boolean> = this.store.select(selectHighContrast);
  nightMode$: Observable<boolean> = this.store.select(selectNightMode);

  bookmarks: any[] = [];
  annotations: any[] = [];
  comments: any[] = [];
  currentPageAnnotations: any[] = [];
  searchResults: any = null;
  visiblePages: number[] = [];
  facingPairs: { left: number | null; right: number | null }[] = [];
  coverFacingPairs: { left: number | null; right: number | null }[] = [];

  showDrawingTools = false;
  showAnnotationTools = false;
  showFloatingNavigator = false;
  commentsPanelOpen = false;
  selectedText: string | null = null;
  isDraggingFile = false;
  resumeDialogOpened = false;

  contextMenu = { visible: false, x: 0, y: 0 };

  private subs: Subscription[] = [];
  private documentId = '';
  private isResizingSidebar = false;
  private destroy$ = new Subject<void>();
  private autoSaveInterval: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private store: Store,
    private dialog: MatDialog,
    private viewerService: ViewerService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const idSub = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.documentId = id;
        this.store.dispatch(loadSmartResumeData({ documentId: id }));
        this.loadAllData();
      }
    });
    this.subs.push(idSub);

    this.setupSubscriptions();
    this.setupKeyboardShortcuts();
    this.setupAutoSave();
    this.setupWindowResize();

    const fileSub = this.route.queryParamMap.subscribe(params => {
      const file = params.get('file');
      if (file) {
        this.store.dispatch(openDocument({ filePath: file }));
      }
    });
    this.subs.push(fileSub);
  }

  ngAfterViewInit(): void {
    const scrollSub = combineLatest([
      this.store.select(selectCurrentPage),
      this.store.select(selectViewMode)
    ]).subscribe(([page, mode]) => {
      if (mode !== 'continuous') {
        setTimeout(() => this.scrollToTop(), 50);
      }
    });
    this.subs.push(scrollSub);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.destroy$.next();
    this.destroy$.complete();
    if (this.autoSaveInterval) clearInterval(this.autoSaveInterval);
    this.store.dispatch(closeDocument());
  }

  private setupSubscriptions(): void {
    this.store.select(selectCurrentPageAnnotations).pipe(
      takeUntil(this.destroy$)
    ).subscribe(anns => {
      this.currentPageAnnotations = anns;
    });

    this.store.select(selectAnnotations).pipe(
      takeUntil(this.destroy$)
    ).subscribe(anns => {
      this.annotations = anns;
    });

    this.store.select(selectBookmarks).pipe(
      takeUntil(this.destroy$)
    ).subscribe(bms => {
      this.bookmarks = bms;
    });

    combineLatest([
      this.store.select(selectCurrentPage),
      this.store.select(selectTotalPages),
      this.store.select(selectViewMode)
    ]).pipe(takeUntil(this.destroy$)).subscribe(([page, total, mode]) => {
      this.visiblePages = this.computeVisiblePages(page, total, mode);
      this.facingPairs = this.computeFacingPairs(total, 'facing');
      this.coverFacingPairs = this.computeFacingPairs(total, 'cover-facing');
    });
  }

  private setupKeyboardShortcuts(): void {
    this.subs.push(
      fromEvent<KeyboardEvent>(document, 'keydown').pipe(
        takeUntil(this.destroy$)
      ).subscribe(event => {
        const ctrl = event.ctrlKey || event.metaKey;

        if (ctrl && event.key === 'o') {
          event.preventDefault();
          this.openFileDialog();
          return;
        }
        if (ctrl && event.key === 's') {
          event.preventDefault();
          this.saveCurrent();
          return;
        }
        if (ctrl && event.key === 'p') {
          event.preventDefault();
          this.onPrint();
          return;
        }
        if (ctrl && event.key === 'f') {
          event.preventDefault();
          this.store.dispatch(openSearch());
          return;
        }
        if (ctrl && event.key === 'z') {
          event.preventDefault();
          this.onUndo();
          return;
        }
        if (ctrl && event.key === 'y') {
          event.preventDefault();
          this.onRedo();
          return;
        }
        if (ctrl && (event.key === '=' || event.key === '+')) {
          event.preventDefault();
          this.store.dispatch(zoomIn());
          return;
        }
        if (ctrl && event.key === '-') {
          event.preventDefault();
          this.store.dispatch(zoomOut());
          return;
        }
        if (ctrl && event.key === '0') {
          event.preventDefault();
          this.store.dispatch(setZoom({ zoom: 1 }));
          return;
        }

        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          if (!event.ctrlKey && !event.metaKey) {
            event.preventDefault();
            this.nextPage();
          }
          return;
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          if (!event.ctrlKey && !event.metaKey) {
            event.preventDefault();
            this.prevPage();
          }
          return;
        }
        if (event.key === 'PageDown') {
          event.preventDefault();
          this.nextPage();
          return;
        }
        if (event.key === 'PageUp') {
          event.preventDefault();
          this.prevPage();
          return;
        }
        if (event.key === 'Home') {
          event.preventDefault();
          this.goToPage(1);
          return;
        }
        if (event.key === 'End') {
          event.preventDefault();
          this.goToPage(this.getTotalPages());
          return;
        }
        if (event.key === ' ' && !ctrl) {
          event.preventDefault();
          this.nextPage();
          return;
        }
        if (event.key === 'F11') {
          event.preventDefault();
          this.toggleFullscreen();
          return;
        }
        if (event.key === 'Escape') {
          if (this.contextMenu.visible) {
            this.contextMenu.visible = false;
            return;
          }
          if (this.commentsPanelOpen) {
            this.commentsPanelOpen = false;
            return;
          }
          this.store.dispatch(setActiveTool({ tool: null }));
          return;
        }
      })
    );
  }

  private setupAutoSave(): void {
    this.autoSaveInterval = setInterval(() => {
      this.saveCurrent();
    }, 60000);
  }

  private setupWindowResize(): void {
    this.subs.push(
      fromEvent(window, 'resize').pipe(
        debounceTime(200),
        takeUntil(this.destroy$)
      ).subscribe(() => {
        const resized = this.getMaxWidth();
      })
    );
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.isResizingSidebar = false;
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isResizingSidebar) {
      const newWidth = Math.max(180, Math.min(600, event.clientX));
      this.store.dispatch({ type: '[Viewer] Set Sidebar Width', width: newWidth });
    }
  }

  @HostListener('document:contextmenu', ['$event'])
  onDocumentRightClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('.viewer-main') || target.closest('.pages-container')) {
      event.preventDefault();
      this.contextMenu = { visible: true, x: event.clientX, y: event.clientY };
    }
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.contextMenu.visible = false;
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingFile = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.name.endsWith('.pdf')) {
        this.store.dispatch(openDocument({ filePath: file.name }));
        this.snackBar.open(`Opening ${file.name}...`, '', { duration: 2000 });
      }
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingFile = true;
  }

  onMouseWheel(event: WheelEvent): void {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      const delta = event.deltaY > 0 ? -0.05 : 0.05;
      let zoom = this.getCurrentZoom();
      zoom = Math.max(0.1, Math.min(10, zoom + delta));
      this.store.dispatch(setZoom({ zoom }));
    }
  }

  onScroll(event: Event): void {
    const target = event.target as HTMLElement;
    this.store.dispatch(setScrollPosition({ x: target.scrollLeft, y: target.scrollTop }));

    const mode = this.getViewMode();
    if (mode === 'continuous') {
      const containerCenter = target.clientHeight / 2;
      const items = target.querySelectorAll('.continuous-page');
      items.forEach((el, index) => {
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height / 2;
        if (Math.abs(elCenter - containerCenter) < rect.height / 2) {
          this.store.dispatch(setCurrentPage({ page: index + 1 }));
        }
      });
    }
  }

  onPageRendered(event: { pageNumber: number; width: number; height: number }): void {}

  onTextSelected(event: { text: string; bounds: DOMRect }): void {
    this.selectedText = event.text;
  }

  private computeVisiblePages(page: number, total: number, mode: string): number[] {
    if (total === 0) return [];
    if (mode === 'continuous') {
      const start = Math.max(1, page - 2);
      const end = Math.min(total, page + 2);
      const pages: number[] = [];
      for (let i = start; i <= end; i++) pages.push(i);
      return pages;
    }
    return [page];
  }

  private computeFacingPairs(total: number, mode: string): { left: number | null; right: number | null }[] {
    const pairs: { left: number | null; right: number | null }[] = [];
    if (mode === 'cover-facing' && total >= 1) {
      pairs.push({ left: 1, right: null });
      for (let i = 2; i <= total; i += 2) {
        pairs.push({ left: i, right: i + 1 <= total ? i + 1 : null });
      }
    } else {
      for (let i = 1; i <= total; i += 2) {
        pairs.push({ left: i, right: i + 1 <= total ? i + 1 : null });
      }
    }
    return pairs;
  }

  prevPage(): void {
    this.store.dispatch(setCurrentPage({ page: this.getCurrentPage() - 1 }));
  }

  nextPage(): void {
    this.store.dispatch(setCurrentPage({ page: this.getCurrentPage() + 1 }));
  }

  goToPage(page: number): void {
    this.store.dispatch(setCurrentPage({ page }));
  }

  scrollToTop(): void {
    if (this.viewerMain?.nativeElement) {
      this.viewerMain.nativeElement.scrollTop = 0;
    }
  }

  getMaxWidth(): number {
    const sidebarWidth = this.getSidebarWidth();
    const available = window.innerWidth - sidebarWidth - 80;
    return Math.min(available, 1200);
  }

  getCanvasWidth(): number {
    return Math.min(window.innerWidth - this.getSidebarWidth() - 80, 1200);
  }

  getCanvasHeight(): number {
    return this.getCanvasWidth() * 1.414;
  }

  clearActiveTool(): void {
    this.store.dispatch(setActiveTool({ tool: null }));
  }

  onToolSelected(tool: string | null): void {
    this.showDrawingTools = tool !== null;
    this.showAnnotationTools = tool !== null;
  }

  openFileDialog(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        this.store.dispatch(openDocument({ filePath: (file as any).path || file.name }));
      }
    };
    input.click();
  }

  saveCurrent(): void {
    this.store.dispatch(saveDocument({ filePath: this.documentId }));
  }

  onPrint(): void {
    window.print();
  }

  onUndo(): void {
    this.store.dispatch(undo({ documentId: this.documentId }));
  }

  onRedo(): void {
    this.store.dispatch(redo({ documentId: this.documentId }));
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

  startSidebarResize(event: MouseEvent): void {
    this.isResizingSidebar = true;
    event.preventDefault();
  }

  contextMenuAction(action: string): void {
    this.contextMenu.visible = false;
    switch (action) {
      case 'copy':
        document.execCommand('copy');
        break;
      case 'paste':
        document.execCommand('paste');
        break;
      case 'highlight':
        this.store.dispatch(setActiveTool({ tool: 'highlight' as any }));
        this.store.dispatch(setActiveColor({ color: '#ffeb3b' }));
        break;
      case 'comment':
        this.commentsPanelOpen = true;
        break;
      case 'print':
        this.onPrint();
        break;
    }
  }

  onAnnotationCreated(draft: any): void {
    const annotation = {
      documentId: this.documentId,
      annotationType: draft.type.toUpperCase(),
      pageNumber: this.getCurrentPage(),
      xPosition: draft.points[0]?.x,
      yPosition: draft.points[0]?.y,
      width: draft.quads?.[0]?.width,
      height: draft.quads?.[0]?.height,
      color: draft.color,
      opacity: draft.opacity,
      lineWidth: draft.lineWidth,
      content: draft.content || (draft.type === 'freeText' ? draft.content : undefined)
    };

    this.viewerService.createAnnotation(annotation).subscribe({
      next: () => {
        this.loadAllData();
        this.snackBar.open('Annotation created', '', { duration: 1500 });
      },
      error: () => {
        this.snackBar.open('Failed to create annotation', '', { duration: 2000 });
      }
    });
  }

  onDeleteAnnotation(ann: any): void {
    if (!ann?.id) return;
    this.viewerService.deleteAnnotation(ann.id).subscribe({
      next: () => {
        this.loadAllData();
        this.snackBar.open('Annotation deleted', '', { duration: 1500 });
      }
    });
  }

  onSelectAnnotation(ann: any): void {
    if (ann?.pageNumber) {
      this.store.dispatch(setCurrentPage({ page: ann.pageNumber }));
    }
  }

  onCommentAdded(event: { pageNumber: number; content: string }): void {
    this.viewerService.createComment({
      documentId: this.documentId,
      pageNumber: event.pageNumber,
      author: 'User',
      content: event.content
    }).subscribe({
      next: () => this.loadAllData()
    });
  }

  onCommentResolved(comment: any): void {
    this.viewerService.updateComment(comment.id, { resolved: !comment.resolved }).subscribe({
      next: () => this.loadAllData()
    });
  }

  onCommentDeleted(comment: any): void {
    this.viewerService.deleteComment(comment.id).subscribe({
      next: () => this.loadAllData()
    });
  }

  openAddBookmarkDialog(): void {
    this.viewerService.createBookmark({
      documentId: this.documentId,
      title: `Page ${this.getCurrentPage()}`,
      pageNumber: this.getCurrentPage()
    }).subscribe({ next: () => this.loadAllData() });
  }

  onDeleteBookmark(bm: any): void {
    this.viewerService.deleteBookmark(bm.id).subscribe({
      next: () => this.loadAllData()
    });
  }

  retryLoad(): void {
    this.store.dispatch(openDocument({ filePath: this.documentId }));
  }

  private loadAllData(): void {
    this.loadBookmarks();
    this.loadAnnotations();
    this.loadComments();
    this.store.dispatch(loadThumbnails({
      filePath: this.documentId,
      pageCount: this.getTotalPages()
    }));
  }

  private loadBookmarks(): void {
    this.viewerService.getBookmarks(this.documentId).subscribe({
      next: (bms) => this.bookmarks = bms
    });
  }

  private loadAnnotations(): void {
    this.viewerService.getAnnotations(this.documentId).subscribe({
      next: (anns) => {
        this.annotations = anns;
        this.currentPageAnnotations = anns.filter(a => a.pageNumber === this.getCurrentPage());
      }
    });
  }

  private loadComments(): void {
    this.viewerService.getComments(this.documentId).subscribe({
      next: (cmts) => this.comments = cmts
    });
  }

  private getCurrentPage(): number {
    let page = 1;
    this.currentPage$.subscribe(p => page = p).unsubscribe();
    return page;
  }

  private getTotalPages(): number {
    let total = 0;
    this.totalPages$.subscribe(t => total = t).unsubscribe();
    return total;
  }

  private getCurrentZoom(): number {
    let z = 1;
    this.zoom$.subscribe(v => z = v).unsubscribe();
    return z;
  }

  private getViewMode(): string {
    let mode = 'single';
    this.viewMode$.subscribe(v => mode = v).unsubscribe();
    return mode;
  }

  private getSidebarWidth(): number {
    let open = true;
    let width = 280;
    this.sidebarOpen$.subscribe(v => open = v).unsubscribe();
    this.sidebarWidth$.subscribe(w => width = w).unsubscribe();
    return open ? width : 0;
  }
}
