import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectSidebarTab, selectThumbnails, selectTotalPages, selectCurrentPage } from '../../../../core/store/reader/reader.selectors';
import { setCurrentPage } from '../../../../core/store/reader/reader.actions';

@Component({
  selector: 'df-viewer-sidebar',
  standalone: false,
  template: `
    <div class="sidebar">
      <div class="sidebar-tabs">
        <button *ngFor="let tab of tabs" class="tab-btn"
          [class.active]="(activeTab$ | async) === tab.id"
          (click)="switchTab(tab.id)"
          [matTooltip]="tab.label">
          <mat-icon>{{ tab.icon }}</mat-icon>
        </button>
      </div>

      <div class="sidebar-content">
        <ng-container [ngSwitch]="activeTab$ | async">
          <!-- Thumbnails Panel -->
          <div *ngSwitchCase="'thumbnails'" class="panel thumbnails-panel">
            <div class="panel-header">
              <span class="panel-title">Thumbnails</span>
              <span class="page-count">{{ totalPages$ | async }} pages</span>
            </div>
            <div class="thumbnails-grid" *ngIf="(thumbnails$ | async) as thumbs">
              <div *ngFor="let page of getPages()" class="thumbnail-item"
                [class.active]="page === (currentPage$ | async)"
                (click)="goToPage(page)">
                <div class="thumbnail-img">
                  <img *ngIf="thumbs[page]; else loadingThumb"
                    [src]="thumbs[page]" [alt]="'Page ' + page">
                  <ng-template #loadingThumb>
                    <div class="thumb-placeholder">
                      <mat-spinner diameter="16"></mat-spinner>
                    </div>
                  </ng-template>
                </div>
                <span class="thumb-label">{{ page }}</span>
              </div>
            </div>
          </div>

          <!-- Bookmarks Panel -->
          <div *ngSwitchCase="'bookmarks'" class="panel">
            <div class="panel-header">
              <span class="panel-title">Bookmarks</span>
              <button mat-icon-button (click)="addBookmark.emit()" matTooltip="Add bookmark" size="small">
                <mat-icon>bookmark_add</mat-icon>
              </button>
            </div>
            <div class="panel-body">
              <df-empty-state *ngIf="!bookmarks?.length"
                icon="bookmark_border"
                title="No bookmarks"
                message="Bookmark pages to quickly find them later">
              </df-empty-state>
              <div *ngFor="let bm of bookmarks" class="list-item" (click)="goToPage(bm.pageNumber)">
                <mat-icon class="bm-icon" [style.color]="bm.color || '#ff9800'">bookmark</mat-icon>
                <div class="item-content">
                  <div class="item-title">{{ bm.title || 'Page ' + bm.pageNumber }}</div>
                  <div class="item-subtitle">Page {{ bm.pageNumber }}</div>
                </div>
                <button mat-icon-button (click)="deleteBookmark.emit(bm); $event.stopPropagation()" size="small">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            </div>
          </div>

          <!-- Annotations Panel -->
          <div *ngSwitchCase="'annotations'" class="panel">
            <div class="panel-header">
              <span class="panel-title">Annotations</span>
              <span class="badge">{{ annotations?.length || 0 }}</span>
            </div>
            <div class="panel-body">
              <df-empty-state *ngIf="!annotations?.length"
                icon="edit_note"
                title="No annotations"
                message="Annotate pages to see them here">
              </df-empty-state>
              <div *ngFor="let ann of annotations" class="list-item"
                (click)="selectAnnotation.emit(ann)">
                <div class="ann-color" [style.background]="ann.color"></div>
                <div class="item-content">
                  <div class="item-title">{{ ann.annotationType }}</div>
                  <div class="item-subtitle">Page {{ ann.pageNumber }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Comments Panel -->
          <div *ngSwitchCase="'comments'" class="panel">
            <div class="panel-header">
              <span class="panel-title">Comments</span>
            </div>
            <div class="panel-body">
              <df-empty-state *ngIf="!comments?.length"
                icon="comment"
                title="No comments"
                message="Add comments to pages">
              </df-empty-state>
              <div *ngFor="let c of comments" class="comment-item">
                <div class="comment-content">{{ c.content }}</div>
                <div class="comment-meta">Page {{ c.pageNumber }}</div>
              </div>
            </div>
          </div>

          <!-- Search Results Panel -->
          <div *ngSwitchCase="'search'" class="panel">
            <div class="panel-header">
              <span class="panel-title">Search Results</span>
              <span class="badge">{{ searchResults?.totalResults || 0 }}</span>
            </div>
            <div class="panel-body">
              <df-empty-state *ngIf="!searchResults?.results?.length"
                icon="search"
                title="No results"
                message="Search the document for text">
              </df-empty-state>
              <div *ngFor="let r of searchResults?.results" class="list-item"
                (click)="goToPage(r.pageNumber)">
                <div class="item-content">
                  <div class="item-context" [innerHTML]="r.context"></div>
                  <div class="item-subtitle">Page {{ r.pageNumber }}</div>
                </div>
              </div>
            </div>
          </div>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      display: flex;
      height: 100%;
      background: var(--sidebar-bg, #fafafa);
      border-right: 1px solid var(--border-color, #e0e0e0);
    }
    .sidebar-tabs {
      display: flex;
      flex-direction: column;
      width: 40px;
      background: var(--sidebar-tabs-bg, #f0f0f0);
      border-right: 1px solid var(--border-color, #e0e0e0);
      padding: 4px 0;
    }
    .tab-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: none;
      background: transparent;
      cursor: pointer;
      color: var(--text-secondary, #666);
      transition: all 0.2s;
    }
    .tab-btn:hover { background: rgba(0,0,0,0.05); }
    .tab-btn.active {
      color: var(--primary, #1976d2);
      background: rgba(25,118,210,0.08);
      border-right: 2px solid var(--primary, #1976d2);
    }
    .sidebar-content {
      flex: 1;
      overflow-y: auto;
      min-width: 0;
    }
    .panel { height: 100%; display: flex; flex-direction: column; }
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      font-size: 13px;
      font-weight: 500;
    }
    .panel-body { flex: 1; overflow-y: auto; padding: 4px 0; }
    .panel-title { font-weight: 500; font-size: 13px; }
    .badge {
      background: var(--primary, #1976d2);
      color: white;
      border-radius: 10px;
      padding: 1px 8px;
      font-size: 11px;
    }
    .page-count { font-size: 11px; color: var(--text-secondary); }

    .thumbnails-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
      padding: 8px;
    }
    .thumbnail-item {
      cursor: pointer;
      border: 2px solid transparent;
      border-radius: 4px;
      padding: 4px;
      transition: border-color 0.2s;
    }
    .thumbnail-item:hover { border-color: var(--primary-light, #bbdefb); }
    .thumbnail-item.active { border-color: var(--primary, #1976d2); }
    .thumbnail-img {
      aspect-ratio: 0.707;
      background: #f5f5f5;
      border-radius: 2px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .thumbnail-img img { width: 100%; height: 100%; object-fit: cover; }
    .thumb-placeholder { display: flex; align-items: center; justify-content: center; height: 100px; }
    .thumb-label {
      display: block;
      text-align: center;
      font-size: 11px;
      color: var(--text-secondary, #666);
      margin-top: 2px;
    }

    .list-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      cursor: pointer;
      transition: background 0.15s;
    }
    .list-item:hover { background: rgba(0,0,0,0.04); }
    .item-content { flex: 1; min-width: 0; }
    .item-title {
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .item-subtitle { font-size: 11px; color: var(--text-secondary, #666); }
    .item-context { font-size: 12px; color: var(--text-secondary, #666); line-height: 1.3; }
    .bm-icon { font-size: 20px; width: 20px; height: 20px; }
    .ann-color {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .comment-item {
      padding: 8px 12px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
    }
    .comment-content { font-size: 13px; margin-bottom: 4px; }
    .comment-meta { font-size: 11px; color: var(--text-secondary, #666); }
  `]
})
export class ViewerSidebarComponent {
  @Input() bookmarks: any[] = [];
  @Input() annotations: any[] = [];
  @Input() comments: any[] = [];
  @Input() searchResults: any = null;

  @Output() addBookmark = new EventEmitter<void>();
  @Output() deleteBookmark = new EventEmitter<any>();
  @Output() selectAnnotation = new EventEmitter<any>();

  activeTab$: Observable<string> = this.store.select(selectSidebarTab);
  thumbnails$: Observable<Record<number, string>> = this.store.select(selectThumbnails);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);
  currentPage$: Observable<number> = this.store.select(selectCurrentPage);

  tabs = [
    { id: 'thumbnails', label: 'Thumbnails', icon: 'grid_view' },
    { id: 'bookmarks', label: 'Bookmarks', icon: 'bookmark' },
    { id: 'annotations', label: 'Annotations', icon: 'edit_note' },
    { id: 'comments', label: 'Comments', icon: 'comment' },
    { id: 'search', label: 'Search Results', icon: 'search' }
  ];

  constructor(public store: Store) {
  }

  switchTab(tabId: string): void {
    const action = { type: '[Viewer] Set Sidebar Tab', tab: tabId };
    this.store.dispatch(action);
  }

  getPages(): number[] {
    let total = 0;
    this.totalPages$.subscribe(t => total = t).unsubscribe();
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.store.dispatch(setCurrentPage({ page }));
  }
}
