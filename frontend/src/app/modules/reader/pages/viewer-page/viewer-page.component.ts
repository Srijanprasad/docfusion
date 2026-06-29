import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { MatDialog } from '@angular/material/dialog';
import { Observable, Subscription, combineLatest, fromEvent } from 'rxjs';
import { filter } from 'rxjs/operators';
import {
  selectCurrentPage, selectTotalPages, selectZoom, selectRotation,
  selectViewMode, selectSidebarOpen, selectSidebarWidth,
  selectFullscreen, selectShowResumeDialog, selectSmartResumeData,
  selectDocumentId, selectReaderLoading, selectFilePath
} from '../../../../core/store/reader/reader.selectors';
import {
  closeDocument, setCurrentPage, loadThumbnails,
  loadSmartResumeData, startReadingSession,
  startOver, resumeFromPage, hideResumeDialog, setZoom, setSidebarTab
} from '../../../../core/store/reader/reader.actions';
import { ViewerService } from '../../services/viewer.service';
import { SmartResumeDialogComponent, SmartResumeDialogData } from '../../../../shared/components/smart-resume-dialog/smart-resume-dialog.component';

@Component({
  selector: 'df-viewer-page',
  standalone: false,
  template: `
    <div class="viewer-container" [class.fullscreen]="fullscreen$ | async">
      <df-viewer-toolbar
        [documentId]="(documentId$ | async) || ''">
      </df-viewer-toolbar>

      <df-search-bar
        *ngIf="searchOpen"
        [totalResults]="searchTotalResults"
        [currentMatch]="searchCurrentMatch"
        (searchQuery)="onSearch($event)"
        (nextMatch)="onNextMatch()"
        (prevMatch)="onPrevMatch()"
        (closed)="searchOpen = false">
      </df-search-bar>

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

        <div class="viewer-main" #viewerMain (scroll)="onScroll($event)">
          <div class="pages-container" [style.transform]="getRotationTransform()">
            <ng-container [ngSwitch]="viewMode$ | async">
              <div *ngSwitchCase="'single'" class="single-page-wrapper">
                <df-document-canvas
                  [filePath]="(filePath$ | async) || ''"
                  [pageNumber]="(currentPage$ | async) || 1"
                  [scale]="(zoom$ | async) || 1"
                  [rotation]="(rotation$ | async) || 0"
                  [maxWidth]="getMaxWidth()">
                </df-document-canvas>
                <df-annotation-overlay
                  *ngIf="activeTool"
                  [width]="getCanvasWidth()"
                  [height]="getCanvasHeight()"
                  [activeTool]="activeTool"
                  [activeColor]="activeColor"
                  [existingAnnotations]="currentPageAnnotations"
                  (annotationCreated)="onAnnotationCreated($event)"
                  (selectAnnotation)="onSelectAnnotation($event)">
                </df-annotation-overlay>
              </div>

              <div *ngSwitchCase="'continuous'" class="continuous-mode">
                <div *ngFor="let page of getVisiblePages()" class="continuous-page"
                  [id]="'page-' + page">
                  <df-document-canvas
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="page"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [maxWidth]="getMaxWidth()">
                  </df-document-canvas>
                </div>
              </div>

              <div *ngSwitchCase="'facing'" class="facing-mode">
                <div *ngFor="let pair of getPagePairs()" class="page-pair">
                  <df-document-canvas *ngIf="pair.left"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.left"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                  <df-document-canvas *ngIf="pair.right"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.right"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                </div>
              </div>

              <div *ngSwitchCase="'cover-facing'" class="facing-mode">
                <div *ngFor="let pair of getCoverFacingPairs()" class="page-pair">
                  <df-document-canvas *ngIf="pair.left"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.left"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                  <df-document-canvas *ngIf="pair.right"
                    [filePath]="(filePath$ | async) || ''"
                    [pageNumber]="pair.right"
                    [scale]="(zoom$ | async) || 1"
                    [rotation]="(rotation$ | async) || 0"
                    [maxWidth]="getMaxWidth() / 2">
                  </df-document-canvas>
                </div>
              </div>
            </ng-container>
          </div>
        </div>
      </div>

      <div class="viewer-status">
        <span class="status-left">Page {{ currentPage$ | async }} of {{ totalPages$ | async }}</span>
        <span class="status-center">{{ (zoom$ | async) | percent:'1.0-0' }}</span>
        <span class="status-right" *ngIf="activeTool">
          Tool: {{ activeTool | titlecase }}
          <button mat-icon-button (click)="activeTool = null" size="small">
            <mat-icon>close</mat-icon>
          </button>
        </span>
      </div>

      <div class="drawing-toolbar floating" *ngIf="!activeTool">
        <button mat-icon-button (click)="activeTool = 'freehand'; activeColor = '#f44336'"
          matTooltip="Freehand drawing">
          <mat-icon>gesture</mat-icon>
        </button>
        <button mat-icon-button (click)="activeTool = 'highlight'; activeColor = '#ffeb3b'"
          matTooltip="Highlight">
          <mat-icon>highlight</mat-icon>
        </button>
        <button mat-icon-button (click)="activeTool = 'underline'; activeColor = '#4caf50'"
          matTooltip="Underline">
          <mat-icon>format_underline</mat-icon>
        </button>
        <button mat-icon-button (click)="activeTool = 'text'; activeColor = '#2196f3'"
          matTooltip="Add text">
          <mat-icon>text_fields</mat-icon>
        </button>
        <button mat-icon-button matTooltip="Add sticky note" (click)="addStickyNote()">
          <mat-icon>sticky_note_2</mat-icon>
        </button>
      </div>

      <div class="color-picker" *ngIf="activeTool">
        <button *ngFor="let c of colors" class="color-swatch"
          [style.background]="c" [class.selected]="activeColor === c"
          (click)="activeColor = c">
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
    }
    .viewer-container.fullscreen { position: fixed; inset: 0; z-index: 1000; }
    .viewer-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }
    .viewer-main {
      flex: 1;
      overflow: auto;
      display: flex;
      justify-content: center;
      background: var(--viewer-bg, #e8e8e8);
    }
    .pages-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
      gap: 8px;
      min-height: 100%;
    }
    .single-page-wrapper {
      position: relative;
      display: inline-block;
    }
    .continuous-mode {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      width: 100%;
    }
    .continuous-page { width: 100%; max-width: 800px; }
    .facing-mode {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      width: 100%;
    }
    .page-pair {
      display: flex;
      gap: 12px;
      justify-content: center;
      width: 100%;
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
    }
    .floating {
      position: absolute;
      right: 16px;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      padding: 4px;
      z-index: 50;
    }
    .color-picker {
      position: absolute;
      right: 16px;
      top: calc(50% + 200px);
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      padding: 8px;
      z-index: 50;
    }
    .color-swatch {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid transparent;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .color-swatch.selected { border-color: #333; }
    .color-swatch:hover { border-color: #666; }
  `]
})
export class ViewerPageComponent implements OnInit, OnDestroy {
  @ViewChild('viewerMain') viewerMain: any;

  currentPage$: Observable<number> = this.store.select(selectCurrentPage);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);
  zoom$: Observable<number> = this.store.select(selectZoom);
  rotation$: Observable<number> = this.store.select(selectRotation);
  viewMode$: Observable<string> = this.store.select(selectViewMode);
  sidebarOpen$: Observable<boolean> = this.store.select(selectSidebarOpen);
  sidebarWidth$: Observable<number> = this.store.select(selectSidebarWidth);
  fullscreen$: Observable<boolean> = this.store.select(selectFullscreen);
  documentId$: Observable<string | null> = this.store.select(selectDocumentId);
  filePath$: Observable<string | null> = this.store.select(selectFilePath);
  loading$: Observable<boolean> = this.store.select(selectReaderLoading);

  activeTool: string | null = null;
  activeColor: string = '#f44336';
  searchOpen = false;
  searchTotalResults = 0;
  searchCurrentMatch = 0;
  searchResults: any = null;
  resumeDialogOpened = false;

  bookmarks: any[] = [];
  annotations: any[] = [];
  comments: any[] = [];
  currentPageAnnotations: any[] = [];

  colors = ['#f44336', '#ff9800', '#ffeb3b', '#4caf50', '#2196f3', '#9c27b0', '#000000', '#757575'];

  private subs: Subscription[] = [];
  private documentId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private store: Store,
    private dialog: MatDialog,
    private viewerService: ViewerService
  ) {}

  ngOnInit(): void {
    const idSub = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.documentId = id;
        this.store.dispatch(loadSmartResumeData({ documentId: id }));
      }
    });
    this.subs.push(idSub);

    const resumeSub = this.store.select(selectShowResumeDialog).pipe(
      filter(show => show && !this.resumeDialogOpened)
    ).subscribe(() => {
      this.openResumeDialog();
    });
    this.subs.push(resumeSub);

    const scrollSub = combineLatest([
      this.store.select(selectCurrentPage),
      this.store.select(selectViewMode)
    ]).subscribe(([page, mode]) => {
      if (mode !== 'single') return;
      setTimeout(() => this.scrollToTop(), 50);
    });
    this.subs.push(scrollSub);

    this.subs.push(
      fromEvent(document, 'keydown').subscribe((e: Event) => {
        const event = e as KeyboardEvent;
        if (event.ctrlKey || event.metaKey) {
          if (event.key === '=' || event.key === '+') {
            event.preventDefault();
            this.store.dispatch(setZoom({ zoom: Math.min(this.getCurrentZoom() + 0.25, 5) }));
          } else if (event.key === '-') {
            event.preventDefault();
            this.store.dispatch(setZoom({ zoom: Math.max(this.getCurrentZoom() - 0.25, 0.25) }));
          } else if (event.key === '0') {
            event.preventDefault();
            this.store.dispatch(setZoom({ zoom: 1 }));
          }
        }
        if (event.key === 'Escape' && this.activeTool) {
          this.activeTool = null;
        }
        if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
          event.preventDefault();
          this.searchOpen = true;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.store.dispatch(closeDocument());
  }

  private openResumeDialog(): void {
    this.resumeDialogOpened = true;
    const resumeDataSub = this.store.select(selectSmartResumeData)
      .pipe(filter(d => !!d))
      .subscribe(data => {
        const dialogRef = this.dialog.open(SmartResumeDialogComponent, {
          data: { resumeData: data } as SmartResumeDialogData,
          disableClose: true,
          width: '520px'
        });

        dialogRef.afterClosed().subscribe(result => {
          this.resumeDialogOpened = false;
          if (result) {
            this.onResumeAction(result);
          } else {
            this.store.dispatch(hideResumeDialog());
          }
        });
      });
    this.subs.push(resumeDataSub);
  }

  getMaxWidth(): number {
    const sidebarWidth = this.getSidebarWidth();
    const available = window.innerWidth - sidebarWidth - 80;
    return Math.min(available, 1000);
  }

  getCanvasWidth(): number {
    return Math.min(window.innerWidth - this.getSidebarWidth() - 80, 1000);
  }

  getCanvasHeight(): number {
    return this.getCanvasWidth() * 1.414;
  }

  private getSidebarWidth(): number {
    let open = true;
    let width = 280;
    this.sidebarOpen$.subscribe(v => open = v).unsubscribe();
    this.sidebarWidth$.subscribe(w => width = w).unsubscribe();
    return open ? width : 0;
  }

  private getCurrentZoom(): number {
    let z = 1;
    this.zoom$.subscribe(v => z = v).unsubscribe();
    return z;
  }

  getVisiblePages(): number[] {
    let total = 0;
    this.totalPages$.subscribe(t => total = t).unsubscribe();
    if (total === 0) return [];

    let current = 0;
    this.currentPage$.subscribe(p => current = p).unsubscribe();

    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);
    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  getPagePairs(): { left: number | null; right: number | null }[] {
    let total = 0;
    this.totalPages$.subscribe(t => total = t).unsubscribe();
    const pairs: { left: number | null; right: number | null }[] = [];
    for (let i = 1; i <= total; i += 2) {
      pairs.push({ left: i, right: i + 1 <= total ? i + 1 : null });
    }
    return pairs;
  }

  getCoverFacingPairs(): { left: number | null; right: number | null }[] {
    let total = 0;
    this.totalPages$.subscribe(t => total = t).unsubscribe();
    const pairs: { left: number | null; right: number | null }[] = [];
    if (total >= 1) pairs.push({ left: 1, right: null });
    for (let i = 2; i <= total; i += 2) {
      pairs.push({ left: i, right: i + 1 <= total ? i + 1 : null });
    }
    return pairs;
  }

  getRotationTransform(): string {
    let rotation = 0;
    this.rotation$.subscribe(r => rotation = r).unsubscribe();
    if (rotation === 0) return '';
    return `rotate(${rotation}deg)`;
  }

  scrollToTop(): void {
    if (this.viewerMain?.nativeElement) {
      this.viewerMain.nativeElement.scrollTop = 0;
    }
  }

  onScroll(event: Event): void {
    if (this.getViewMode() !== 'continuous') return;
    const target = event.target as HTMLElement;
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

  private getViewMode(): string {
    let mode = 'single';
    this.viewMode$.subscribe(v => mode = v).unsubscribe();
    return mode;
  }

  onSearch(query: any): void {
    this.viewerService.search(query.query, this.documentId,
      query.caseSensitive, query.wholeWord, query.regex)
      .subscribe({
        next: (res) => {
          this.searchResults = res;
          this.searchTotalResults = res.totalResults || 0;
          this.searchCurrentMatch = 0;
          this.store.dispatch(setSidebarTab({ tab: 'search' }));
        },
        error: () => {
          this.searchResults = null;
          this.searchTotalResults = 0;
        }
      });
  }

  onNextMatch(): void {
    if (!this.searchResults?.results?.length) return;
    this.searchCurrentMatch = (this.searchCurrentMatch + 1) % this.searchResults.results.length;
    const match = this.searchResults.results[this.searchCurrentMatch];
    if (match) this.store.dispatch(setCurrentPage({ page: match.pageNumber }));
  }

  onPrevMatch(): void {
    if (!this.searchResults?.results?.length) return;
    this.searchCurrentMatch = (this.searchCurrentMatch - 1 + this.searchResults.results.length)
      % this.searchResults.results.length;
    const match = this.searchResults.results[this.searchCurrentMatch];
    if (match) this.store.dispatch(setCurrentPage({ page: match.pageNumber }));
  }

  onAnnotationCreated(draft: any): void {
    const annotation = {
      documentId: this.documentId,
      annotationType: draft.type.toUpperCase(),
      pageNumber: this.getCurrentPage(),
      xPosition: draft.points[0]?.x,
      yPosition: draft.points[0]?.y,
      color: draft.color,
      opacity: draft.opacity,
      lineWidth: draft.lineWidth,
      content: draft.type === 'text' ? 'New text' : undefined
    };
    this.viewerService.createAnnotation(annotation).subscribe({
      next: () => this.loadAnnotations()
    });
  }

  addStickyNote(): void {
    this.viewerService.createAnnotation({
      documentId: this.documentId,
      annotationType: 'STICKY_NOTE',
      pageNumber: this.getCurrentPage(),
      xPosition: 100,
      yPosition: 100,
      color: '#ffeb3b',
      content: 'New sticky note'
    }).subscribe({ next: () => this.loadAnnotations() });
  }

  openAddBookmarkDialog(): void {
    this.viewerService.createBookmark({
      documentId: this.documentId,
      title: `Page ${this.getCurrentPage()}`,
      pageNumber: this.getCurrentPage(),
      pinned: false
    }).subscribe({ next: () => this.loadBookmarks() });
  }

  onDeleteBookmark(bm: any): void {
    this.viewerService.deleteBookmark(bm.id).subscribe({
      next: () => this.loadBookmarks()
    });
  }

  onSelectAnnotation(ann: any): void {
    this.store.dispatch(setCurrentPage({ page: ann.pageNumber }));
  }

  onResumeAction(action: any): void {
    if (action.action === 'resume' || action.action === 'continue') {
      const page = action.page || 1;
      this.store.dispatch(resumeFromPage({ page }));
      this.store.dispatch(startReadingSession({ documentId: this.documentId, pageStart: page }));
    } else {
      this.store.dispatch(startOver());
      this.store.dispatch(startReadingSession({ documentId: this.documentId, pageStart: 1 }));
    }
    this.loadBookmarks();
    this.loadAnnotations();
    this.store.dispatch(loadThumbnails({ filePath: this.documentId, pageCount: this.getTotalPages() }));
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
}
