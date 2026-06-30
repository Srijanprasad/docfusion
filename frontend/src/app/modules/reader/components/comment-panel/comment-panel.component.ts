import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { selectCurrentPage } from '../../../../core/store/reader/reader.selectors';

export interface CommentData {
  id: string;
  documentId: string;
  pageNumber: number;
  annotationId?: string;
  author: string;
  avatar?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  resolved: boolean;
  replies?: CommentData[];
}

type SortOption = 'page' | 'date' | 'status';
type FilterOption = 'all' | 'unresolved';

@Component({
  selector: 'df-comment-panel',
  standalone: false,
  template: `
    <div class="comment-panel">
      <div class="panel-header">
        <span class="panel-title">Comments</span>
        <span class="comment-count">{{ filteredComments.length }}</span>
      </div>

      <div class="panel-toolbar">
        <div class="sort-controls">
          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="sort-select">
            <mat-select [value]="sortBy" (selectionChange)="sortBy = $event.value; applyFilters()">
              <mat-option value="page">By Page</mat-option>
              <mat-option value="date">By Date</mat-option>
              <mat-option value="status">By Status</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
        <div class="filter-controls">
          <mat-button-toggle-group [value]="filterBy" (change)="filterBy = $event.value; applyFilters()"
            appearance="outline" size="small">
            <mat-button-toggle value="all">All</mat-button-toggle>
            <mat-button-toggle value="unresolved">Open</mat-button-toggle>
          </mat-button-toggle-group>
        </div>
      </div>

      <div class="comments-list" *ngIf="filteredComments.length > 0; else emptyState">
        <div *ngFor="let comment of filteredComments" class="comment-item"
          [class.resolved]="comment.resolved">
          <div class="comment-header">
            <div class="author-info">
              <div class="author-avatar" [style.background]="getAvatarColor(comment.author)">
                {{ getInitials(comment.author) }}
              </div>
              <div class="author-details">
                <span class="author-name">{{ comment.author }}</span>
                <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
              </div>
            </div>
            <span class="page-badge" *ngIf="comment.pageNumber">Pg {{ comment.pageNumber }}</span>
          </div>

          <div class="comment-body">
            <p class="comment-content">{{ comment.content }}</p>
          </div>

          <div class="comment-actions">
            <button mat-button (click)="toggleResolve(comment)" size="small" class="action-btn">
              <mat-icon>{{ comment.resolved ? 'undo' : 'check_circle' }}</mat-icon>
              {{ comment.resolved ? 'Reopen' : 'Resolve' }}
            </button>
            <button mat-button (click)="toggleReplies(comment)" size="small" class="action-btn"
              *ngIf="comment.replies?.length">
              <mat-icon>reply</mat-icon>
              {{ comment.replies?.length }} {{ comment.replies?.length === 1 ? 'reply' : 'replies' }}
            </button>
            <button mat-icon-button (click)="deleteComment(comment)" size="small" class="delete-btn"
              matTooltip="Delete">
              <mat-icon>delete_outline</mat-icon>
            </button>
          </div>

          <div class="replies-section" *ngIf="expandedReplies[comment.id]">
            <div *ngFor="let reply of comment.replies" class="reply-item">
              <div class="reply-header">
                <span class="reply-author">{{ reply.author }}</span>
                <span class="reply-time">{{ formatTime(reply.createdAt) }}</span>
              </div>
              <p class="reply-content">{{ reply.content }}</p>
            </div>
            <div class="reply-input">
              <input [(ngModel)]="replyTexts[comment.id]"
                (keydown.enter)="addReply(comment)"
                placeholder="Write a reply..."
                class="reply-field">
              <button mat-icon-button (click)="addReply(comment)" size="small" class="send-btn"
                [disabled]="!replyTexts[comment.id]?.trim()">
                <mat-icon>send</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">
          <mat-icon class="empty-icon">comment</mat-icon>
          <h3 class="empty-title">No comments</h3>
          <p class="empty-message">
            {{ filterBy === 'unresolved' ? 'All comments resolved!' : 'No comments on this document yet.' }}
          </p>
        </div>
      </ng-template>

      <div class="add-comment-section">
        <div class="add-comment-input">
          <textarea [(ngModel)]="newCommentText"
            (keydown.enter)="addComment($event)"
            placeholder="Add a comment..."
            rows="2"
            class="comment-textarea"></textarea>
        </div>
        <div class="add-comment-footer">
          <span class="page-indicator">Page {{ currentPage$ | async }}</span>
          <button mat-raised-button color="primary"
            (click)="addComment($event)"
            [disabled]="!newCommentText.trim()"
            size="small">Post</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .comment-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--surface-bg, #fff);
    }
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
    }
    .panel-title { font-size: 14px; font-weight: 500; }
    .comment-count {
      background: var(--primary, #1976d2);
      color: #fff;
      border-radius: 10px;
      padding: 1px 8px;
      font-size: 11px;
    }
    .panel-toolbar {
      padding: 8px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
    }
    .sort-select { width: 100%; }
    .filter-controls { display: flex; justify-content: center; }
    .comments-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px 0;
    }
    .comment-item {
      padding: 10px 16px;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      transition: background 0.15s;
    }
    .comment-item:hover { background: var(--hover-bg, rgba(0,0,0,0.02)); }
    .comment-item.resolved { opacity: 0.6; }
    .comment-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .author-info { display: flex; align-items: center; gap: 8px; }
    .author-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 600;
      color: #fff;
      flex-shrink: 0;
    }
    .author-details { display: flex; flex-direction: column; }
    .author-name { font-size: 13px; font-weight: 500; }
    .comment-time { font-size: 11px; color: var(--text-secondary, #666); }
    .page-badge {
      font-size: 10px;
      background: var(--badge-bg, #e3f2fd);
      color: var(--primary, #1976d2);
      padding: 1px 6px;
      border-radius: 4px;
      flex-shrink: 0;
    }
    .comment-body { margin-bottom: 6px; }
    .comment-content { font-size: 13px; line-height: 1.4; margin: 0; }
    .comment-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .action-btn {
      font-size: 12px;
      line-height: 28px;
      min-width: 0;
      padding: 0 8px;
    }
    .action-btn mat-icon { font-size: 16px; width: 16px; height: 16px; line-height: 16px; margin-right: 4px; }
    .delete-btn { width: 28px; height: 28px; line-height: 28px; margin-left: auto; }
    .delete-btn mat-icon { font-size: 16px; width: 16px; height: 16px; line-height: 16px; }

    .replies-section {
      margin-left: 24px;
      padding: 8px 0 4px;
      border-left: 2px solid var(--border-color, #e0e0e0);
      padding-left: 12px;
    }
    .reply-item { margin-bottom: 8px; }
    .reply-header { display: flex; gap: 8px; margin-bottom: 2px; }
    .reply-author { font-size: 12px; font-weight: 500; }
    .reply-time { font-size: 10px; color: var(--text-secondary, #666); }
    .reply-content { font-size: 12px; margin: 0; line-height: 1.3; }
    .reply-input {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-top: 6px;
    }
    .reply-field {
      flex: 1;
      border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 16px;
      padding: 6px 12px;
      font-size: 12px;
      outline: none;
      background: var(--input-bg, #f5f5f5);
    }
    .reply-field:focus { border-color: var(--primary, #1976d2); }
    .send-btn { width: 28px; height: 28px; line-height: 28px; }
    .send-btn mat-icon { font-size: 16px; width: 16px; height: 16px; line-height: 16px; }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;
      flex: 1;
    }
    .empty-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--text-hint, #ccc);
      margin-bottom: 12px;
    }
    .empty-title { font-size: 16px; font-weight: 500; color: var(--text-secondary, #666); margin: 0 0 4px; }
    .empty-message { font-size: 13px; color: var(--text-hint, #999); margin: 0; }

    .add-comment-section {
      border-top: 1px solid var(--border-color, #e0e0e0);
      padding: 12px 16px;
    }
    .add-comment-input { margin-bottom: 8px; }
    .comment-textarea {
      width: 100%;
      border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 13px;
      font-family: inherit;
      outline: none;
      resize: none;
      background: var(--input-bg, #f5f5f5);
      box-sizing: border-box;
    }
    .comment-textarea:focus { border-color: var(--primary, #1976d2); }
    .add-comment-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .page-indicator { font-size: 11px; color: var(--text-secondary, #666); }
  `]
})
export class CommentPanelComponent implements OnInit, OnDestroy {
  @Input() comments: CommentData[] = [];
  @Input() documentId = '';
  @Output() commentAdded = new EventEmitter<{ pageNumber: number; content: string }>();
  @Output() commentResolved = new EventEmitter<CommentData>();
  @Output() commentDeleted = new EventEmitter<CommentData>();
  @Output() replyAdded = new EventEmitter<{ commentId: string; content: string }>();

  currentPage$: Observable<number> = this.store.select(selectCurrentPage);

  sortBy: SortOption = 'date';
  filterBy: FilterOption = 'all';
  newCommentText = '';
  filteredComments: CommentData[] = [];
  expandedReplies: Record<string, boolean> = {};
  replyTexts: Record<string, string> = {};

  private destroy$ = new Subject<void>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.applyFilters();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  applyFilters(): void {
    let filtered = [...this.comments];

    if (this.filterBy === 'unresolved') {
      filtered = filtered.filter(c => !c.resolved);
    }

    switch (this.sortBy) {
      case 'page':
        filtered.sort((a, b) => a.pageNumber - b.pageNumber || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'date':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'status':
        filtered.sort((a, b) => Number(a.resolved) - Number(b.resolved) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    this.filteredComments = filtered;
  }

  addComment(event: Event): void {
    event.preventDefault();
    if (!this.newCommentText.trim()) return;

    let currentPage = 1;
    this.currentPage$.subscribe(p => currentPage = p).unsubscribe();

    this.commentAdded.emit({
      pageNumber: currentPage,
      content: this.newCommentText.trim()
    });
    this.newCommentText = '';
  }

  toggleResolve(comment: CommentData): void {
    this.commentResolved.emit(comment);
  }

  toggleReplies(comment: CommentData): void {
    this.expandedReplies[comment.id] = !this.expandedReplies[comment.id];
  }

  addReply(comment: CommentData): void {
    const text = this.replyTexts[comment.id];
    if (!text?.trim()) return;
    this.replyAdded.emit({ commentId: comment.id, content: text.trim() });
    this.replyTexts[comment.id] = '';
  }

  deleteComment(comment: CommentData): void {
    this.commentDeleted.emit(comment);
  }

  getAvatarColor(name: string): string {
    const colors = ['#f44336', '#e91e63', '#9c27b0', '#3f51b5', '#2196f3', '#009688', '#4caf50', '#ff9800'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }

  getInitials(name: string): string {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  formatTime(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }
}
