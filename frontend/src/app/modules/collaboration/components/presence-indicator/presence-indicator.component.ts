import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CollaborationWebSocketService } from '../../services/collaboration-websocket.service';
import { CollaborationService } from '../../services/collaboration.service';

@Component({
  selector: 'df-presence-indicator',
  standalone: false,
  template: `
    <div class="presence-indicator" *ngIf="users.length > 0" [matTooltip]="tooltipText">
      <div class="presence-avatars">
        <div *ngFor="let user of visibleUsers" class="presence-avatar"
          [style.background]="getAvatarColor(user.userId)"
          [matTooltip]="user.displayName || user.username">
          <span class="avatar-initials">{{ getInitials(user.displayName || user.username) }}</span>
          <span class="online-dot"></span>
        </div>
        <div *ngIf="extraCount > 0" class="presence-extra" [matTooltip]="'+' + extraCount + ' more'">
          +{{ extraCount }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .presence-indicator { display: flex; align-items: center; }
    .presence-avatars { display: flex; align-items: center; gap: -4px; }
    .presence-avatar {
      width: 28px; height: 28px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      position: relative;
      border: 2px solid var(--toolbar-bg, #f5f5f5);
      margin-left: -6px;
      cursor: pointer;
    }
    .presence-avatar:first-child { margin-left: 0; }
    .avatar-initials { font-size: 11px; font-weight: 600; color: white; }
    .online-dot {
      position: absolute;
      bottom: -1px; right: -1px;
      width: 8px; height: 8px;
      background: #4caf50;
      border-radius: 50%;
      border: 2px solid var(--toolbar-bg, #f5f5f5);
    }
    .presence-extra {
      width: 28px; height: 28px;
      border-radius: 50%;
      background: #e0e0e0;
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 600;
      margin-left: -6px;
      cursor: pointer;
    }
  `]
})
export class PresenceIndicatorComponent implements OnInit, OnDestroy {
  @Input() documentId: string = '';

  users: any[] = [];
  visibleUsers: any[] = [];
  extraCount = 0;
  tooltipText = '';

  private avatarColors = [
    '#1976d2', '#388e3c', '#d32f2f', '#f57c00', '#7b1fa2',
    '#00796b', '#c2185b', '#455a64', '#1565c0', '#2e7d32'
  ];

  constructor(
    private wsService: CollaborationWebSocketService,
    private collabService: CollaborationService
  ) {}

  ngOnInit(): void {
    this.wsService.subscribe<{ users: any[]; count: number }>(
      `/topic/documents/${this.documentId}/presence`,
      (msg) => {
        this.users = msg.users || [];
        this.updateDisplay();
      }
    );

    this.collabService.getPresence(this.documentId).subscribe({
      next: (res) => {
        this.users = res.users || [];
        this.updateDisplay();
      }
    });
  }

  ngOnDestroy(): void {
    this.wsService.send(`/app/documents/${this.documentId}/join`, {
      currentPage: 1,
      status: 'offline'
    });
  }

  private updateDisplay(): void {
    this.visibleUsers = this.users.slice(0, 4);
    this.extraCount = Math.max(0, this.users.length - 4);
    this.tooltipText = this.users.map(u => u.displayName || u.username).join(', ');
  }

  getAvatarColor(userId: string): string {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % this.avatarColors.length;
    return this.avatarColors[index];
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  }
}
