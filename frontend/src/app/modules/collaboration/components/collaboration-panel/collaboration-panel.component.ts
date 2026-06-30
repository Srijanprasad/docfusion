import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CollaborationWebSocketService } from '../../services/collaboration-websocket.service';
import { CollaborationService } from '../../services/collaboration.service';

@Component({
  selector: 'df-collaboration-panel',
  standalone: false,
  template: `
    <div class="collab-panel">
      <div class="panel-section">
        <div class="section-header">
          <span class="section-title">Collaborators</span>
          <span class="badge">{{ onlineUsers.length }}</span>
        </div>
        <div class="user-list">
          <div *ngFor="let user of onlineUsers" class="user-item">
            <div class="user-avatar" [style.background]="getAvatarColor(user.userId)">
              {{ getInitials(user.displayName || user.username) }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ user.displayName || user.username }}</span>
              <span class="user-activity">{{ user.activity || 'Viewing' }}</span>
            </div>
          </div>
          <df-empty-state *ngIf="!onlineUsers.length"
            icon="group"
            title="No collaborators"
            message="Share this document to collaborate">
          </df-empty-state>
        </div>
      </div>

      <div class="panel-section">
        <div class="section-header">
          <span class="section-title">Share</span>
        </div>
        <div class="share-actions">
          <button mat-stroked-button color="primary" (click)="openShareDialog()" class="share-btn">
            <mat-icon>share</mat-icon>
            Share Document
          </button>
        </div>
      </div>

      <div class="panel-section">
        <div class="section-header">
          <span class="section-title">Recent Activity</span>
        </div>
        <div class="activity-list">
          <div *ngFor="let activity of activities" class="activity-item">
            <div class="activity-icon">
              <mat-icon [style.fontSize.px]="16">{{ getActivityIcon(activity.activityType) }}</mat-icon>
            </div>
            <div class="activity-content">
              <span class="activity-text">{{ activity.description }}</span>
              <span class="activity-user">{{ activity.displayName }}</span>
              <span class="activity-time">{{ activity.timestamp | timeAgo }}</span>
            </div>
          </div>
          <df-empty-state *ngIf="!activities.length"
            icon="history"
            title="No activity yet"
            message="Activity will appear here">
          </df-empty-state>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .collab-panel { width: 280px; display: flex; flex-direction: column; height: 100%; }
    .panel-section {
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      padding: 12px;
    }
    .section-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 8px;
    }
    .section-title { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-secondary, #666); }
    .badge {
      background: var(--primary, #1976d2); color: white;
      border-radius: 10px; padding: 1px 8px; font-size: 11px;
    }
    .user-list { display: flex; flex-direction: column; gap: 8px; max-height: 200px; overflow-y: auto; }
    .user-item { display: flex; align-items: center; gap: 8px; }
    .user-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 600; color: white; flex-shrink: 0;
    }
    .user-info { display: flex; flex-direction: column; min-width: 0; }
    .user-name { font-size: 13px; font-weight: 500; }
    .user-activity { font-size: 11px; color: var(--text-secondary, #666); }
    .share-actions { padding: 4px 0; }
    .share-btn { width: 100%; }
    .activity-list { display: flex; flex-direction: column; gap: 6px; max-height: 300px; overflow-y: auto; }
    .activity-item { display: flex; gap: 8px; padding: 4px 0; }
    .activity-icon { flex-shrink: 0; }
    .activity-content { display: flex; flex-direction: column; min-width: 0; }
    .activity-text { font-size: 12px; line-height: 1.3; }
    .activity-user { font-size: 11px; color: var(--primary, #1976d2); }
    .activity-time { font-size: 10px; color: var(--text-secondary, #666); }
  `]
})
export class CollaborationPanelComponent implements OnInit, OnDestroy {
  @Input() documentId = '';

  onlineUsers: any[] = [];
  activities: any[] = [];

  private subs: import('rxjs').Subscription[] = [];

  private avatarColors = [
    '#1976d2', '#388e3c', '#d32f2f', '#f57c00', '#7b1fa2',
    '#00796b', '#c2185b', '#455a64', '#1565c0', '#2e7d32'
  ];

  constructor(
    private wsService: CollaborationWebSocketService,
    private collabService: CollaborationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.subs.push(
      this.wsService.subscribe<{ users: any[]; count: number }>(
        `/topic/documents/${this.documentId}/presence`,
        (msg) => { this.onlineUsers = msg.users || []; }
      )
    );

    this.subs.push(
      this.wsService.subscribe(
        `/topic/documents/${this.documentId}/activities`,
        (activity: any) => {
          this.activities.unshift(activity);
          if (this.activities.length > 50) this.activities.pop();
        }
      )
    );

    this.subs.push(
      this.collabService.getPresence(this.documentId).subscribe({
        next: (res) => { this.onlineUsers = res.users || []; }
      })
    );

    this.subs.push(
      this.collabService.getActivities(this.documentId).subscribe({
        next: (acts) => { this.activities = acts; }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  openShareDialog(): void {
    import('../share-dialog/share-dialog.component').then(m => {
      this.dialog.open(m.ShareDialogComponent, {
        data: { documentId: this.documentId },
        width: '480px'
      });
    });
  }

  getAvatarColor(userId: string): string {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return this.avatarColors[Math.abs(hash) % this.avatarColors.length];
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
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
