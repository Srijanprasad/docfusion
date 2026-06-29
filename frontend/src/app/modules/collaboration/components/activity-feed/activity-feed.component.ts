import { Component, Input, OnInit } from '@angular/core';
import { CollaborationService } from '../../services/collaboration.service';

@Component({
  selector: 'df-activity-feed',
  standalone: false,
  template: `
    <div class="activity-feed">
      <div class="feed-header">
        <mat-icon>history</mat-icon>
        <span>Activity</span>
      </div>
      <div class="feed-list" *ngIf="activities.length > 0; else emptyFeed">
        <div *ngFor="let activity of activities" class="feed-item">
          <div class="feed-icon">
            <mat-icon [style.fontSize.px]="16">{{ getActivityIcon(activity.activityType) }}</mat-icon>
          </div>
          <div class="feed-content">
            <span class="feed-text">{{ activity.description }}</span>
            <span class="feed-user">{{ activity.displayName }}</span>
          </div>
          <span class="feed-time">{{ activity.timestamp | timeAgo }}</span>
        </div>
      </div>
      <ng-template #emptyFeed>
        <div class="feed-empty">
          <mat-icon>history_toggle_off</mat-icon>
          <span>No recent activity</span>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .activity-feed {
      max-height: 400px; overflow-y: auto;
      background: var(--surface-bg, #fff);
      border-radius: 8px;
      border: 1px solid var(--border-color, #e0e0e0);
    }
    .feed-header {
      display: flex; align-items: center; gap: 8px;
      padding: 12px 16px;
      font-size: 14px; font-weight: 500;
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      position: sticky; top: 0; background: inherit; z-index: 1;
    }
    .feed-list { padding: 8px 0; }
    .feed-item {
      display: flex; align-items: flex-start; gap: 12px;
      padding: 8px 16px;
      transition: background 0.15s;
    }
    .feed-item:hover { background: rgba(0,0,0,0.03); }
    .feed-icon { flex-shrink: 0; color: var(--text-secondary, #666); margin-top: 2px; }
    .feed-content { flex: 1; min-width: 0; }
    .feed-text { font-size: 13px; display: block; }
    .feed-user { font-size: 11px; color: var(--primary, #1976d2); }
    .feed-time { font-size: 11px; color: var(--text-secondary, #666); white-space: nowrap; }
    .feed-empty {
      display: flex; flex-direction: column; align-items: center;
      padding: 24px; color: var(--text-secondary, #666); gap: 8px;
    }
  `]
})
export class ActivityFeedComponent implements OnInit {
  @Input() documentId: string = '';
  activities: any[] = [];

  constructor(private collabService: CollaborationService) {}

  ngOnInit(): void {
    if (this.documentId) {
      this.collabService.getActivities(this.documentId).subscribe({
        next: (acts) => { this.activities = acts; }
      });
    }
  }

  getActivityIcon(type: string): string {
    const icons: Record<string, string> = {
      'USER_JOINED': 'person_add',
      'USER_LEFT': 'person_remove',
      'ANNOTATION_CREATED': 'edit_note',
      'ANNOTATION_UPDATED': 'edit',
      'ANNOTATION_DELETED': 'delete',
      'HIGHLIGHT_CREATED': 'highlight',
      'PAGE_NAVIGATED': 'auto_stories',
      'COMMENT_ADDED': 'comment',
      'SHARE_CREATED': 'share'
    };
    return icons[type] || 'circle';
  }
}
