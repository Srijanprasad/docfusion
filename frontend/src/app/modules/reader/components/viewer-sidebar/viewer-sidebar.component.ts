import { Component, Input, Output, EventEmitter, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  selectSidebarTab, selectThumbnails, selectTotalPages, selectCurrentPage,
  selectBookmarks, selectAnnotations, selectComments, selectSearchResults,
  selectDocumentId
} from '../../../../core/store/reader/reader.selectors';
import {
  setCurrentPage, setSidebarTab, setSidebarWidth
} from '../../../../core/store/reader/reader.actions';

interface SidebarTabDef {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'df-viewer-sidebar',
  standalone: false,
  template: `
    <div class="sidebar" [style.width.px]="width">
      <div class="sidebar-tabs">
        <button *ngFor="let tab of tabs"
          class="tab-btn"
          [class.active]="(activeTab$ | async) === tab.id"
          (click)="switchTab(tab.id)"
          [matTooltip]="tab.label"
          matTooltipPosition="right">
          <mat-icon>{{ tab.icon }}</mat-icon>
        </button>
      </div>

      <div class="sidebar-content">
        <div class="panel-header">
          <span class="panel-title">{{ getActiveTabLabel() }}</span>
          <div class="panel-actions">
            <button mat-icon-button (click)="toggleSectionCollapse()" size="small"
              matTooltip="Collapse sections" *ngIf="hasCollapsibleSections()">
              <mat-icon>{{ sectionsCollapsed ? 'unfold_more' : 'unfold_less' }}</mat-icon>
            </button>
          </div>
        </div>

        <div class="panel-body" [class.sections-collapsed]="sectionsCollapsed">
          <ng-container [ngSwitch]="activeTab$ | async">

            <div *ngSwitchCase="'thumbnails'" class="thumbnails-panel">
              <div class="thumbnails-grid" *ngIf="(thumbnails$ | async) as thumbs">
                <div *ngFor="let page of getPages()" class="thumbnail-item"
                  [class.active]="page === (currentPage$ | async)"
                  (click)="goToPage(page)"
                  (keydown.enter)="goToPage(page)"
                  tabindex="0" role="button">
                  <div class="thumbnail-img">
                    <img *ngIf="thumbs[page]; else loadingTpl"
                      [src]="thumbs[page]" [alt]="'Page ' + page" loading="lazy">
                    <ng-template #loadingTpl>
                      <div class="thumb-placeholder">
                        <mat-spinner diameter="16"></mat-spinner>
                      </div>
                    </ng-template>
                  </div>
                  <span class="thumb-label">{{ page }}</span>
                </div>
              </div>
              <button class="scroll-to-current" (click)="scrollToCurrent()"
                *ngIf="hasThumbnails()" matTooltip="Scroll to current page">
                <mat-icon>my_location</mat-icon>
              </button>
            </div>

            <div *ngSwitchCase="'bookmarks'" class="bookmarks-panel">
              <div class="section">
                <div class="section-header" (click)="toggleSection('bookmarkFolders')">
                  <mat-icon>folder</mat-icon>
                  <span>Folders</span>
                  <mat-icon class="collapse-icon">{{ isSectionOpen('bookmarkFolders') ? 'expand_less' : 'expand_more' }}</mat-icon>
                </div>
                <div class="section-body" *ngIf="isSectionOpen('bookmarkFolders')">
                  <div class="tree-item folder-item" *ngFor="let folder of bookmarkFolders">
                    <mat-icon class="folder-icon">folder</mat-icon>
                    <span class="item-label">{{ folder.name || 'Untitled' }}</span>
                    <span class="item-count">{{ folder.count }}</span>
                  </div>
                  <df-empty-state *ngIf="!bookmarkFolders?.length"
                    icon="folder_off" title="No folders"
                    message="Create folders to organize bookmarks">
                  </df-empty-state>
                </div>
              </div>

              <div class="section">
                <div class="section-header" (click)="toggleSection('bookmarkItems')">
                  <mat-icon>bookmark</mat-icon>
                  <span>Bookmarks</span>
                  <span class="section-badge">{{ bookmarks?.length || 0 }}</span>
                  <mat-icon class="collapse-icon">{{ isSectionOpen('bookmarkItems') ? 'expand_less' : 'expand_more' }}</mat-icon>
                </div>
                <div class="section-body" *ngIf="isSectionOpen('bookmarkItems')">
                  <button class="add-btn" (click)="addBookmark.emit()">
                    <mat-icon>add</mat-icon> Add bookmark
                  </button>
                  <df-empty-state *ngIf="!bookmarks?.length"
                    icon="bookmark_border" title="No bookmarks"
                    message="Bookmark pages to quickly find them later">
                  </df-empty-state>
                  <div *ngFor="let bm of bookmarks" class="list-item"
                    (click)="goToPage(bm.pageNumber)"
                    (keydown.enter)="goToPage(bm.pageNumber)"
                    tabindex="0" role="button"
                    draggable="true">
                    <mat-icon class="bm-fav" *ngIf="bm.favorite" style="color:#ff9800;font-size:16px">star</mat-icon>
                    <mat-icon class="bm-icon" [style.color]="bm.color || '#ff9800'">bookmark</mat-icon>
                    <div class="item-content">
                      <div class="item-title">{{ bm.title || 'Page ' + bm.pageNumber }}</div>
                      <div class="item-subtitle">Page {{ bm.pageNumber }}</div>
                    </div>
                    <button mat-icon-button (click)="toggleFav(bm); $event.stopPropagation()" size="small"
                      matTooltip="Toggle favorite">
                      <mat-icon>{{ bm.favorite ? 'star' : 'star_outline' }}</mat-icon>
                    </button>
                    <button mat-icon-button (click)="deleteBookmark.emit(bm); $event.stopPropagation()" size="small"
                      matTooltip="Delete bookmark">
                      <mat-icon>close</mat-icon>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'annotations'" class="annotations-panel">
              <div *ngIf="groupedAnnotations.length === 0" class="section">
                <df-empty-state icon="edit_note" title="No annotations"
                  message="Annotate pages to see them here">
                </df-empty-state>
              </div>
              <div *ngFor="let group of groupedAnnotations" class="section">
                <div class="section-header" (click)="toggleSection('annPage_' + group.page)">
                  <mat-icon>description</mat-icon>
                  <span>Page {{ group.page }}</span>
                  <span class="section-badge">{{ group.items.length }}</span>
                  <mat-icon class="collapse-icon">{{ isSectionOpen('annPage_' + group.page) ? 'expand_less' : 'expand_more' }}</mat-icon>
                </div>
                <div class="section-body" *ngIf="isSectionOpen('annPage_' + group.page)">
                  <div *ngFor="let ann of group.items" class="list-item"
                    (click)="selectAnnotation.emit(ann)"
                    (keydown.enter)="selectAnnotation.emit(ann)"
                    tabindex="0" role="button">
                    <div class="ann-color" [style.background]="ann.color || '#ffeb3b'"></div>
                    <div class="item-content">
                      <div class="item-title">{{ ann.annotationType || ann.type }}</div>
                      <div class="item-subtitle">{{ ann.content | slice:0:60 }}{{ ann.content?.length > 60 ? '...' : '' }}</div>
                    </div>
                    <mat-icon class="item-action" *ngIf="ann.locked">lock</mat-icon>
                  </div>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'comments'" class="comments-panel">
              <div *ngIf="groupedComments.length === 0" class="section">
                <df-empty-state icon="comment" title="No comments"
                  message="Add comments to pages">
                </df-empty-state>
              </div>
              <div *ngFor="let group of groupedComments" class="section">
                <div class="section-header" (click)="toggleSection('cmtPage_' + group.page)">
                  <mat-icon>chat</mat-icon>
                  <span>Page {{ group.page }}</span>
                  <span class="section-badge">{{ group.items.length }}</span>
                  <mat-icon class="collapse-icon">{{ isSectionOpen('cmtPage_' + group.page) ? 'expand_less' : 'expand_more' }}</mat-icon>
                </div>
                <div class="section-body" *ngIf="isSectionOpen('cmtPage_' + group.page)">
                  <div *ngFor="let c of group.items" class="comment-item"
                    (click)="goToPage(c.pageNumber)"
                    (keydown.enter)="goToPage(c.pageNumber)"
                    tabindex="0" role="button">
                    <div class="comment-head">
                      <span class="comment-author">{{ c.author || 'Anonymous' }}</span>
                      <span class="comment-status" [class.resolved]="c.resolved">
                        {{ c.resolved ? 'Resolved' : 'Open' }}
                      </span>
                    </div>
                    <div class="comment-content">{{ c.content }}</div>
                    <div class="comment-footer">
                      <span class="comment-reply" *ngIf="c.replyCount">
                        {{ c.replyCount }} {{ c.replyCount === 1 ? 'reply' : 'replies' }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'search'" class="search-panel">
              <div class="section">
                <df-empty-state *ngIf="!searchResults?.results?.length"
                  icon="search" title="No results"
                  message="Search the document for text">
                </df-empty-state>
                <div *ngFor="let r of searchResults?.results" class="list-item"
                  (click)="goToPage(r.pageNumber)"
                  (keydown.enter)="goToPage(r.pageNumber)"
                  tabindex="0" role="button">
                  <div class="item-content">
                    <div class="search-context" [innerHTML]="r.context"></div>
                    <div class="item-subtitle">Page {{ r.pageNumber }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'outline'" class="outline-panel">
              <div class="section">
                <df-empty-state *ngIf="!outlineItems?.length"
                  icon="toc" title="No outline"
                  message="This document has no outline structure">
                </df-empty-state>
                <div *ngFor="let item of outlineItems" class="tree-item"
                  [style.paddingLeft.px]="12 + (item.level || 0) * 16"
                  (click)="goToPage(item.pageNumber)"
                  (keydown.enter)="goToPage(item.pageNumber)"
                  tabindex="0" role="button">
                  <mat-icon>{{ item.expanded ? 'expand_more' : 'chevron_right' }}</mat-icon>
                  <span class="item-label">{{ item.title }}</span>
                  <span class="item-page">{{ item.pageNumber }}</span>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'attachments'" class="attachments-panel">
              <div class="section">
                <df-empty-state *ngIf="!attachments?.length"
                  icon="attachments" title="No attachments"
                  message="This document has no embedded files">
                </df-empty-state>
                <div *ngFor="let att of attachments" class="list-item">
                  <mat-icon>attach_file</mat-icon>
                  <div class="item-content">
                    <div class="item-title">{{ att.name }}</div>
                    <div class="item-subtitle">{{ att.size | fileSize }}</div>
                  </div>
                  <button mat-icon-button (click)="downloadAttachment(att)" size="small"
                    matTooltip="Download">
                    <mat-icon>download</mat-icon>
                  </button>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'layers'" class="layers-panel">
              <div class="section">
                <df-empty-state *ngIf="!layers?.length"
                  icon="layers" title="No layers"
                  message="This document has no layers">
                </df-empty-state>
                <div *ngFor="let layer of layers" class="list-item">
                  <mat-slide-toggle [checked]="layer.visible"
                    (change)="toggleLayer(layer)">
                  </mat-slide-toggle>
                  <div class="item-content">
                    <div class="item-title">{{ layer.name }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div *ngSwitchCase="'history'" class="history-panel">
              <div class="section">
                <df-empty-state *ngIf="!historyItems?.length"
                  icon="history" title="No history"
                  message="Navigation history will appear here">
                </df-empty-state>
                <div *ngFor="let h of historyItems" class="list-item"
                  (click)="goToPage(h.pageNumber)"
                  (keydown.enter)="goToPage(h.pageNumber)"
                  tabindex="0" role="button">
                  <mat-icon>history</mat-icon>
                  <div class="item-content">
                    <div class="item-title">Page {{ h.pageNumber }}</div>
                    <div class="item-subtitle">{{ h.timestamp | timeAgo }}</div>
                  </div>
                </div>
              </div>
            </div>

          </ng-container>
        </div>
      </div>

      <div class="resize-handle"
        (mousedown)="startResize($event)"
        (mouseup)="stopResize()">
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      display: flex;
      height: 100%;
      background: var(--sidebar-bg, #fafafa);
      border-right: 1px solid var(--border-color, #e0e0e0);
      position: relative;
      overflow: hidden;
      animation: sidebarIn 0.15s ease;
    }
    @keyframes sidebarIn { from { width: 0; opacity: 0; } to { opacity: 1; } }

    .sidebar-tabs {
      display: flex;
      flex-direction: column;
      width: 40px;
      background: var(--sidebar-tabs-bg, #f0f0f0);
      border-right: 1px solid var(--border-color, #e0e0e0);
      padding: 4px 0;
      flex-shrink: 0;
      overflow-y: auto;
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
      transition: all 0.15s;
    }
    .tab-btn:hover { background: rgba(0,0,0,0.05); }
    .tab-btn.active {
      color: var(--primary, #1976d2);
      background: rgba(25,118,210,0.08);
      border-right: 2px solid var(--primary, #1976d2);
    }

    .sidebar-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      overflow: hidden;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      font-size: 13px;
      font-weight: 500;
      flex-shrink: 0;
    }
    .panel-title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .panel-actions { display: flex; align-items: center; gap: 4px; }

    .panel-body {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
    }
    .panel-body.sections-collapsed .section-body { display: none !important; }

    .section { border-bottom: 1px solid var(--border-color, #e8e8e8); }
    .section-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 500;
      color: var(--text-secondary, #666);
      transition: background 0.1s;
      user-select: none;
    }
    .section-header:hover { background: rgba(0,0,0,0.03); }
    .section-header mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .section-body { padding: 2px 0; }
    .section-badge {
      margin-left: auto;
      background: var(--border-color, #e0e0e0);
      border-radius: 10px;
      padding: 0 6px;
      font-size: 10px;
      line-height: 18px;
      min-width: 18px;
      text-align: center;
    }
    .collapse-icon { margin-left: 2px; font-size: 18px; width: 18px; height: 18px; }

    .thumbnails-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 6px;
      padding: 8px;
    }
    .thumbnail-item {
      cursor: pointer;
      border: 2px solid transparent;
      border-radius: 4px;
      padding: 4px;
      transition: border-color 0.15s;
    }
    .thumbnail-item:hover { border-color: var(--primary-light, #bbdefb); }
    .thumbnail-item.active { border-color: var(--primary, #1976d2); background: rgba(25,118,210,0.04); }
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
    .thumb-placeholder { display: flex; align-items: center; justify-content: center; height: 80px; }
    .thumb-label {
      display: block;
      text-align: center;
      font-size: 10px;
      color: var(--text-secondary, #666);
      margin-top: 2px;
    }
    .scroll-to-current {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      width: 100%;
      padding: 6px;
      border: none;
      background: transparent;
      cursor: pointer;
      font-size: 11px;
      color: var(--primary, #1976d2);
      transition: background 0.1s;
    }
    .scroll-to-current:hover { background: rgba(25,118,210,0.06); }
    .scroll-to-current mat-icon { font-size: 14px; width: 14px; height: 14px; }

    .list-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      cursor: pointer;
      transition: background 0.1s;
      min-height: 36px;
    }
    .list-item:hover { background: rgba(0,0,0,0.04); }
    .item-content { flex: 1; min-width: 0; }
    .item-title {
      font-size: 12px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .item-subtitle { font-size: 11px; color: var(--text-secondary, #999); margin-top: 1px; }
    .item-action { font-size: 14px; width: 14px; height: 14px; color: var(--text-secondary, #999); }
    .item-count {
      margin-left: auto;
      font-size: 10px;
      color: var(--text-secondary, #999);
      background: var(--border-color, #e8e8e8);
      border-radius: 8px;
      padding: 0 6px;
      line-height: 16px;
    }

    .tree-item {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 5px 12px;
      cursor: pointer;
      font-size: 12px;
      transition: background 0.1s;
    }
    .tree-item:hover { background: rgba(0,0,0,0.04); }
    .tree-item mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .tree-item .item-label { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tree-item .item-page { font-size: 10px; color: var(--text-secondary, #999); }
    .folder-item .folder-icon { color: #ffb74d; font-size: 18px; width: 18px; height: 18px; }

    .bm-icon { font-size: 18px; width: 18px; height: 18px; flex-shrink: 0; }
    .bm-fav { flex-shrink: 0; }

    .ann-color {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .comment-item {
      padding: 8px 12px;
      border-bottom: 1px solid var(--border-color, #f0f0f0);
      cursor: pointer;
      transition: background 0.1s;
    }
    .comment-item:hover { background: rgba(0,0,0,0.03); }
    .comment-head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
    .comment-author { font-size: 12px; font-weight: 500; }
    .comment-status {
      font-size: 10px;
      padding: 1px 6px;
      border-radius: 8px;
      background: #fff3e0;
      color: #e65100;
    }
    .comment-status.resolved { background: #e8f5e9; color: #2e7d32; }
    .comment-content { font-size: 12px; line-height: 1.4; margin-bottom: 4px; }
    .comment-footer { font-size: 11px; color: var(--text-secondary, #999); }
    .comment-reply { cursor: pointer; color: var(--primary, #1976d2); }

    .search-context { font-size: 12px; color: var(--text-secondary, #666); line-height: 1.3; }

    .add-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      width: calc(100% - 16px);
      margin: 4px 8px;
      padding: 6px 8px;
      border: 1px dashed var(--border-color, #ccc);
      border-radius: 4px;
      background: transparent;
      cursor: pointer;
      font-size: 12px;
      color: var(--text-secondary, #666);
      transition: all 0.15s;
    }
    .add-btn:hover {
      border-color: var(--primary, #1976d2);
      color: var(--primary, #1976d2);
      background: rgba(25,118,210,0.04);
    }
    .add-btn mat-icon { font-size: 16px; width: 16px; height: 16px; }

    .resize-handle {
      position: absolute;
      right: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      cursor: col-resize;
      background: transparent;
      transition: background 0.15s;
      z-index: 10;
    }
    .resize-handle:hover,
    .resize-handle.active { background: var(--primary, #1976d2); }

    ::ng-deep .mat-mdc-icon-button.mat-mdc-icon-button-size-small { width: 28px; height: 28px; line-height: 28px; }
    ::ng-deep .mat-mdc-icon-button.mat-mdc-icon-button-size-small .mat-mdc-icon { font-size: 16px; width: 16px; height: 16px; line-height: 16px; }
  `]
})
export class ViewerSidebarComponent implements OnInit, OnDestroy {
  @Input() bookmarks: any[] = [];
  @Input() annotations: any[] = [];
  @Input() comments: any[] = [];
  @Input() searchResults: any = null;
  @Input() outlineItems: any[] = [];
  @Input() attachments: any[] = [];
  @Input() layers: any[] = [];
  @Input() historyItems: any[] = [];
  @Input() bookmarkFolders: any[] = [];

  @Output() addBookmark = new EventEmitter<void>();
  @Output() deleteBookmark = new EventEmitter<any>();
  @Output() selectAnnotation = new EventEmitter<any>();

  activeTab$: Observable<string> = this.store.select(selectSidebarTab);
  thumbnails$: Observable<Record<number, string>> = this.store.select(selectThumbnails);
  totalPages$: Observable<number> = this.store.select(selectTotalPages);
  currentPage$: Observable<number> = this.store.select(selectCurrentPage);
  storeBookmarks$: Observable<any[]> = this.store.select(selectBookmarks);
  storeAnnotations$: Observable<any[]> = this.store.select(selectAnnotations);
  storeComments$: Observable<any[]> = this.store.select(selectComments);
  storeSearchResults$: Observable<any> = this.store.select(selectSearchResults);
  documentId$: Observable<string | null> = this.store.select(selectDocumentId);

  width = 280;
  sectionsCollapsed = false;
  private sectionState = new Set<string>();
  private isResizing = false;
  private destroy$ = new Subject<void>();

  tabs: SidebarTabDef[] = [
    { id: 'thumbnails', label: 'Thumbnails', icon: 'grid_view' },
    { id: 'bookmarks', label: 'Bookmarks', icon: 'bookmark' },
    { id: 'annotations', label: 'Annotations', icon: 'edit_note' },
    { id: 'comments', label: 'Comments', icon: 'comment' },
    { id: 'search', label: 'Search', icon: 'search' },
    { id: 'outline', label: 'Outline', icon: 'toc' },
    { id: 'attachments', label: 'Attachments', icon: 'attachment' },
    { id: 'layers', label: 'Layers', icon: 'layers' },
    { id: 'history', label: 'History', icon: 'history' }
  ];

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.store.select(selectSidebarWidth).pipe(takeUntil(this.destroy$))
      .subscribe(w => this.width = w);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get groupedAnnotations(): { page: number; items: any[] }[] {
    const map = new Map<number, any[]>();
    (this.annotations || []).forEach(a => {
      const p = a.pageNumber || a.page;
      if (!map.has(p)) map.set(p, []);
      map.get(p)!.push(a);
    });
    return Array.from(map.entries())
      .map(([page, items]) => ({ page, items }))
      .sort((a, b) => a.page - b.page);
  }

  get groupedComments(): { page: number; items: any[] }[] {
    const map = new Map<number, any[]>();
    (this.comments || []).forEach(c => {
      const p = c.pageNumber || c.page;
      if (!map.has(p)) map.set(p, []);
      map.get(p)!.push(c);
    });
    return Array.from(map.entries())
      .map(([page, items]) => ({ page, items }))
      .sort((a, b) => a.page - b.page);
  }

  getActiveTabLabel(): string {
    const tab = this.tabs.find(t => t.id === this.getActiveTab());
    return tab?.label || '';
  }

  hasCollapsibleSections(): boolean {
    const active = this.getActiveTab();
    return ['bookmarks', 'annotations', 'comments'].includes(active);
  }

  hasThumbnails(): boolean {
    let count = 0;
    this.totalPages$.subscribe(t => count = t).unsubscribe();
    return count > 0;
  }

  private getActiveTab(): string {
    let tab = 'thumbnails';
    this.activeTab$.subscribe(t => tab = t).unsubscribe();
    return tab;
  }

  switchTab(tabId: string): void {
    this.store.dispatch(setSidebarTab({ tab: tabId as any }));
  }

  getPages(): number[] {
    let total = 0;
    this.totalPages$.subscribe(t => total = t).unsubscribe();
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.store.dispatch(setCurrentPage({ page }));
  }

  scrollToCurrent(): void {
    const el = document.querySelector('.thumbnail-item.active');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  toggleSectionCollapse(): void {
    this.sectionsCollapsed = !this.sectionsCollapsed;
  }

  toggleSection(id: string): void {
    if (this.sectionState.has(id)) {
      this.sectionState.delete(id);
    } else {
      this.sectionState.add(id);
    }
  }

  isSectionOpen(id: string): boolean {
    return !this.sectionState.has(id);
  }

  toggleFav(bm: any): void {
    this.store.dispatch({ type: '[Viewer] Toggle Favorite Bookmark', id: bm.id });
  }

  downloadAttachment(att: any): void {
    const a = document.createElement('a');
    a.href = att.url || '';
    a.download = att.name || 'attachment';
    a.click();
  }

  toggleLayer(layer: any): void {
    layer.visible = !layer.visible;
  }

  startResize(event: MouseEvent): void {
    this.isResizing = true;
    event.preventDefault();
  }

  stopResize(): void {
    this.isResizing = false;
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isResizing) {
      const newWidth = Math.max(180, Math.min(600, event.clientX));
      this.width = newWidth;
      this.store.dispatch(setSidebarWidth({ width: newWidth }));
    }
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.isResizing = false;
  }
}
