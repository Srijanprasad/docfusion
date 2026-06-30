import { Component, Input, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject, fromEvent } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';
import {
  selectCurrentPage, selectTotalPages, selectZoom, selectViewMode,
  selectSidebarOpen, selectFullscreen, selectCanUndo, selectCanRedo,
  selectDocumentId, selectActiveTool
} from '../../../../core/store/reader/reader.selectors';
import {
  toggleSidebar, setFullscreen, setViewMode, setZoom, zoomIn, zoomOut,
  undo, redo, firstPage, lastPage, nextPage, previousPage,
  rotateClockwise, rotateCounterClockwise, saveDocument, closeDocument,
  openPrintDialog, setActiveTool, openDocument, openSearch,
  setCurrentPage
} from '../../../../core/store/reader/reader.actions';

@Component({
  selector: 'df-viewer-toolbar',
  standalone: false,
  template: `
    <mat-toolbar class="viewer-toolbar" color="primary">
      <div class="toolbar-inner">
        <div class="toolbar-left">
          <button mat-icon-button (click)="store.dispatch(toggleSidebar())"
            matTooltip="Toggle sidebar" class="sidebar-toggle">
            <mat-icon>{{ (sidebarOpen$ | async) ? 'chevron_left' : 'menu' }}</mat-icon>
          </button>

          <div class="separator"></div>

          <button mat-icon-button [matMenuTriggerFor]="fileMenu" matTooltip="File menu">
            <mat-icon>description</mat-icon>
          </button>
          <mat-menu #fileMenu="matMenu">
            <button mat-menu-item (click)="openFile()">
              <mat-icon>folder_open</mat-icon> <span>Open</span>
              <span class="shortcut">Ctrl+O</span>
            </button>
            <button mat-menu-item (click)="store.dispatch(saveDocument({}))">
              <mat-icon>save</mat-icon> <span>Save</span>
              <span class="shortcut">Ctrl+S</span>
            </button>
            <button mat-menu-item (click)="saveAs()">
              <mat-icon>save_alt</mat-icon> <span>Save As</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="store.dispatch(openPrintDialog())">
              <mat-icon>print</mat-icon> <span>Print</span>
              <span class="shortcut">Ctrl+P</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="store.dispatch(closeDocument())">
              <mat-icon>close</mat-icon> <span>Close</span>
            </button>
          </mat-menu>

          <button mat-icon-button [matMenuTriggerFor]="editMenu" matTooltip="Edit menu">
            <mat-icon>edit</mat-icon>
          </button>
          <mat-menu #editMenu="matMenu">
            <button mat-menu-item [disabled]="(canUndo$ | async) === false"
              (click)="store.dispatch(undo())">
              <mat-icon>undo</mat-icon> <span>Undo</span>
              <span class="shortcut">Ctrl+Z</span>
            </button>
            <button mat-menu-item [disabled]="(canRedo$ | async) === false"
              (click)="store.dispatch(redo())">
              <mat-icon>redo</mat-icon> <span>Redo</span>
              <span class="shortcut">Ctrl+Y</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="execCmd('cut')">
              <mat-icon>content_cut</mat-icon> <span>Cut</span>
              <span class="shortcut">Ctrl+X</span>
            </button>
            <button mat-menu-item (click)="execCmd('copy')">
              <mat-icon>content_copy</mat-icon> <span>Copy</span>
              <span class="shortcut">Ctrl+C</span>
            </button>
            <button mat-menu-item (click)="execCmd('paste')">
              <mat-icon>content_paste</mat-icon> <span>Paste</span>
              <span class="shortcut">Ctrl+V</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="execCmd('selectAll')">
              <mat-icon>select_all</mat-icon> <span>Select All</span>
              <span class="shortcut">Ctrl+A</span>
            </button>
          </mat-menu>

          <button mat-icon-button [matMenuTriggerFor]="viewMenu" matTooltip="View menu">
            <mat-icon>visibility</mat-icon>
          </button>
          <mat-menu #viewMenu="matMenu">
            <button mat-menu-item (click)="store.dispatch(zoomIn())">
              <mat-icon>zoom_in</mat-icon> <span>Zoom In</span>
              <span class="shortcut">Ctrl++</span>
            </button>
            <button mat-menu-item (click)="store.dispatch(zoomOut())">
              <mat-icon>zoom_out</mat-icon> <span>Zoom Out</span>
              <span class="shortcut">Ctrl+-</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 1.5 }))">
              <mat-icon>width</mat-icon> <span>Fit Width</span>
            </button>
            <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 1 }))">
              <mat-icon>fit_screen</mat-icon> <span>Fit Page</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="toggleFullscreen()">
              <mat-icon>{{ (fullscreen$ | async) ? 'fullscreen_exit' : 'fullscreen' }}</mat-icon>
              <span>{{ (fullscreen$ | async) ? 'Exit Fullscreen' : 'Fullscreen' }}</span>
              <span class="shortcut">F11</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="store.dispatch(rotateCounterClockwise())">
              <mat-icon>rotate_left</mat-icon> <span>Rotate CCW</span>
            </button>
            <button mat-menu-item (click)="store.dispatch(rotateClockwise())">
              <mat-icon>rotate_right</mat-icon> <span>Rotate CW</span>
            </button>
          </mat-menu>

          <button mat-icon-button [matMenuTriggerFor]="toolsMenu" matTooltip="Tools menu">
            <mat-icon>build</mat-icon>
          </button>
          <mat-menu #toolsMenu="matMenu">
            <button mat-menu-item (click)="activateTool(null)"
              [class.active-tool]="(activeTool$ | async) === null">
              <mat-icon>pan_tool</mat-icon> <span>Select</span>
            </button>
            <button mat-menu-item (click)="activateTool('hand')"
              [class.active-tool]="(activeTool$ | async) === 'hand'">
              <mat-icon>back_hand</mat-icon> <span>Hand</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="activateTool('highlight')"
              [class.active-tool]="(activeTool$ | async) === 'highlight'">
              <mat-icon>highlight</mat-icon> <span>Highlight</span>
            </button>
            <button mat-menu-item (click)="activateTool('freehand')"
              [class.active-tool]="activeTool$ | async">
              <mat-icon>gesture</mat-icon> <span>Drawing</span>
            </button>
            <button mat-menu-item (click)="activateTool('stickyNote')"
              [class.active-tool]="(activeTool$ | async) === 'stickyNote'">
              <mat-icon>note_add</mat-icon> <span>Annotation</span>
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="activateTool('stamp')"
              [class.active-tool]="(activeTool$ | async) === 'stamp'">
              <mat-icon>draw</mat-icon> <span>Signature</span>
            </button>
            <button mat-menu-item (click)="activateTool('freeText')"
              [class.active-tool]="(activeTool$ | async) === 'freeText'">
              <mat-icon>text_fields</mat-icon> <span>Form Filler</span>
            </button>
          </mat-menu>
        </div>

        <div class="toolbar-center">
          <div class="nav-controls">
            <button mat-icon-button (click)="store.dispatch(firstPage())"
              [disabled]="(currentPage$ | async)! <= 1" matTooltip="First page">
              <mat-icon>first_page</mat-icon>
            </button>
            <button mat-icon-button (click)="store.dispatch(previousPage())"
              [disabled]="(currentPage$ | async)! <= 1" matTooltip="Previous page">
              <mat-icon>navigate_before</mat-icon>
            </button>

            <div class="page-input-group">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="page-input">
                <input matInput type="number" [value]="currentPage$ | async"
                  (keydown.enter)="goToPage($event)" min="1"
                  [max]="totalPages$ | async" class="page-field">
              </mat-form-field>
              <span class="page-sep">/</span>
              <span class="page-total">{{ totalPages$ | async }}</span>
            </div>

            <button mat-icon-button (click)="store.dispatch(nextPage())"
              [disabled]="(currentPage$ | async)! >= (totalPages$ | async)!"
              matTooltip="Next page">
              <mat-icon>navigate_next</mat-icon>
            </button>
            <button mat-icon-button (click)="store.dispatch(lastPage())"
              [disabled]="(currentPage$ | async)! >= (totalPages$ | async)!"
              matTooltip="Last page">
              <mat-icon>last_page</mat-icon>
            </button>
          </div>

          <div class="separator"></div>

          <div class="zoom-controls">
            <button mat-icon-button (click)="store.dispatch(zoomOut())" matTooltip="Zoom out">
              <mat-icon>zoom_out</mat-icon>
            </button>
            <button mat-icon-button [matMenuTriggerFor]="zoomMenu" class="zoom-level-btn">
              <span class="zoom-pct">{{ (zoom$ | async) | percent:'1.0-0' }}</span>
              <mat-icon class="dd-icon">arrow_drop_down</mat-icon>
            </button>
            <mat-menu #zoomMenu="matMenu">
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 0.5 }))">50%</button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 0.75 }))">75%</button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 1 }))">100%</button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 1.25 }))">125%</button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 1.5 }))">150%</button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 2 }))">200%</button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 3 }))">300%</button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 4 }))">400%</button>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 1.5 }))">
                <mat-icon>width</mat-icon> Fit Width
              </button>
              <button mat-menu-item (click)="store.dispatch(setZoom({ zoom: 1 }))">
                <mat-icon>fit_screen</mat-icon> Fit Page
              </button>
            </mat-menu>
            <button mat-icon-button (click)="store.dispatch(zoomIn())" matTooltip="Zoom in">
              <mat-icon>zoom_in</mat-icon>
            </button>
          </div>

          <div class="separator"></div>

          <div class="view-mode-group">
            <button mat-icon-button
              [class.active]="(viewMode$ | async) === 'single'"
              (click)="store.dispatch(setViewMode({ mode: 'single' }))"
              matTooltip="Single page">
              <mat-icon>chrome_reader_mode</mat-icon>
            </button>
            <button mat-icon-button
              [class.active]="(viewMode$ | async) === 'continuous'"
              (click)="store.dispatch(setViewMode({ mode: 'continuous' }))"
              matTooltip="Continuous scroll">
              <mat-icon>view_stream</mat-icon>
            </button>
            <button mat-icon-button
              [class.active]="(viewMode$ | async) === 'facing'"
              (click)="store.dispatch(setViewMode({ mode: 'facing' }))"
              matTooltip="Two-page facing">
              <mat-icon>view_column</mat-icon>
            </button>
            <button mat-icon-button
              [class.active]="(viewMode$ | async) === 'cover-facing'"
              (click)="store.dispatch(setViewMode({ mode: 'cover-facing' }))"
              matTooltip="Book view">
              <mat-icon>menu_book</mat-icon>
            </button>
          </div>
        </div>

        <div class="toolbar-right">
          <div class="quick-access" *ngIf="!isNarrow">
            <button mat-icon-button (click)="store.dispatch(undo())"
              [disabled]="(canUndo$ | async) === false" matTooltip="Undo">
              <mat-icon>undo</mat-icon>
            </button>
            <button mat-icon-button (click)="store.dispatch(redo())"
              [disabled]="(canRedo$ | async) === false" matTooltip="Redo">
              <mat-icon>redo</mat-icon>
            </button>
            <div class="separator"></div>
            <button mat-icon-button (click)="store.dispatch(rotateCounterClockwise())"
              matTooltip="Rotate left">
              <mat-icon>rotate_left</mat-icon>
            </button>
            <button mat-icon-button (click)="store.dispatch(rotateClockwise())"
              matTooltip="Rotate right">
              <mat-icon>rotate_right</mat-icon>
            </button>
            <div class="separator"></div>
          </div>

          <button mat-icon-button [matMenuTriggerFor]="moreMenu" *ngIf="isNarrow"
            matTooltip="More actions">
            <mat-icon>more_vert</mat-icon>
          </button>
          <mat-menu #moreMenu="matMenu" *ngIf="isNarrow">
            <button mat-menu-item (click)="store.dispatch(undo())"
              [disabled]="(canUndo$ | async) === false">
              <mat-icon>undo</mat-icon> Undo
            </button>
            <button mat-menu-item (click)="store.dispatch(redo())"
              [disabled]="(canRedo$ | async) === false">
              <mat-icon>redo</mat-icon> Redo
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="store.dispatch(rotateCounterClockwise())">
              <mat-icon>rotate_left</mat-icon> Rotate Left
            </button>
            <button mat-menu-item (click)="store.dispatch(rotateClockwise())">
              <mat-icon>rotate_right</mat-icon> Rotate Right
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="store.dispatch(openPrintDialog())">
              <mat-icon>print</mat-icon> Print
            </button>
            <button mat-menu-item (click)="store.dispatch(openSearch())">
              <mat-icon>search</mat-icon> Find
            </button>
          </mat-menu>

          <button mat-icon-button (click)="toggleFullscreen()" matTooltip="Fullscreen">
            <mat-icon>{{ (fullscreen$ | async) ? 'fullscreen_exit' : 'fullscreen' }}</mat-icon>
          </button>
        </div>
      </div>
    </mat-toolbar>
  `,
  styles: [`
    .viewer-toolbar {
      height: 48px;
      padding: 0 4px;
      background: var(--toolbar-bg, #f5f5f5);
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      color: var(--text-primary, #333);
      box-shadow: 0 1px 4px rgba(0,0,0,0.08);
      z-index: 100;
    }
    .toolbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 100%;
      gap: 4px;
    }
    .toolbar-left,
    .toolbar-center,
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .toolbar-center { flex: 1; justify-content: center; }
    .toolbar-right { gap: 2px; }

    .separator {
      width: 1px;
      height: 24px;
      background: var(--border-color, #e0e0e0);
      margin: 0 4px;
      flex-shrink: 0;
    }

    .sidebar-toggle { margin-right: 2px; }

    .nav-controls { display: flex; align-items: center; gap: 1px; }
    .page-input-group {
      display: flex;
      align-items: center;
      gap: 3px;
    }
    .page-input { width: 50px; }
    .page-field { text-align: center; }
    .page-sep { font-size: 13px; color: var(--text-secondary, #666); }
    .page-total {
      font-size: 13px;
      color: var(--text-secondary, #666);
      min-width: 36px;
    }

    .zoom-controls { display: flex; align-items: center; gap: 1px; }
    .zoom-level-btn {
      display: flex;
      align-items: center;
      gap: 1px;
      min-width: 54px;
      font-size: 13px;
    }
    .zoom-pct { font-variant-numeric: tabular-nums; }
    .dd-icon { font-size: 18px; width: 18px; height: 18px; }

    .view-mode-group {
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .view-mode-group .active { color: var(--primary, #1976d2); }

    .quick-access { display: flex; align-items: center; gap: 2px; }

    .shortcut {
      margin-left: auto;
      padding-left: 24px;
      font-size: 11px;
      color: var(--text-secondary, #999);
    }

    ::ng-deep .active-tool {
      background: rgba(25,118,210,0.1) !important;
      color: var(--primary, #1976d2) !important;
    }
    ::ng-deep .active-tool mat-icon { color: var(--primary, #1976d2) !important; }

    ::ng-deep .mat-mdc-icon-button { width: 36px; height: 36px; line-height: 36px; }
    ::ng-deep .mat-mdc-icon-button .mat-mdc-icon { font-size: 20px; width: 20px; height: 20px; line-height: 20px; }
    ::ng-deep .mat-mdc-form-field-infix { min-height: 28px; padding-top: 4px !important; padding-bottom: 4px !important; }
  `]
})
export class ViewerToolbarComponent implements OnInit, OnDestroy {
  @Input() documentId = '';

  currentPage$: Observable<number> = this.store.select(selectCurrentPage);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);
  zoom$: Observable<number> = this.store.select(selectZoom);
  viewMode$: Observable<string> = this.store.select(selectViewMode);
  sidebarOpen$: Observable<boolean> = this.store.select(selectSidebarOpen);
  fullscreen$: Observable<boolean> = this.store.select(selectFullscreen);
  canUndo$: Observable<boolean> = this.store.select(selectCanUndo);
  canRedo$: Observable<boolean> = this.store.select(selectCanRedo);
  activeTool$: Observable<string | null> = this.store.select(selectActiveTool);

  isNarrow = false;
  protected readonly firstPage = firstPage;
  protected readonly lastPage = lastPage;
  protected readonly nextPage = nextPage;
  protected readonly previousPage = previousPage;
  protected readonly zoomIn = zoomIn;
  protected readonly zoomOut = zoomOut;
  protected readonly setZoom = setZoom;
  protected readonly setViewMode = setViewMode;
  protected readonly toggleSidebar = toggleSidebar;
  protected readonly setFullscreen = setFullscreen;
  protected readonly rotateClockwise = rotateClockwise;
  protected readonly rotateCounterClockwise = rotateCounterClockwise;
  protected readonly undo = undo;
  protected readonly redo = redo;
  protected readonly saveDocument = saveDocument;
  protected readonly closeDocument = closeDocument;
  protected readonly openPrintDialog = openPrintDialog;
  protected readonly openSearch = openSearch;

  private destroy$ = new Subject<void>();

  constructor(protected store: Store) {}

  ngOnInit(): void {
    fromEvent(window, 'resize').pipe(
      debounceTime(100),
      takeUntil(this.destroy$)
    ).subscribe(() => this.checkWidth());
    this.checkWidth();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private checkWidth(): void {
    this.isNarrow = window.innerWidth < 900;
  }

  goToPage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const page = parseInt(input.value, 10);
    if (page > 0) {
      this.store.dispatch(setCurrentPage({ page }));
    }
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

  activateTool(tool: string | null): void {
    this.store.dispatch(setActiveTool({ tool: tool as any }));
  }

  openFile(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.docx,.xlsx,.pptx,.txt';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        this.store.dispatch(openDocument({ filePath: (file as any).path || file.name }));
      }
    };
    input.click();
  }

  saveAs(): void {
    this.store.dispatch(saveDocument({ outputPath: undefined }));
  }

  execCmd(cmd: string): void {
    document.execCommand(cmd);
  }
}
