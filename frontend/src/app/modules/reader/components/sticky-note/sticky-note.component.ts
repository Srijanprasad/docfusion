import { Component, Input, Output, EventEmitter, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'df-sticky-note',
  standalone: false,
  template: `
    <div class="sticky-note" [class.collapsed]="collapsed"
      [style.background]="color"
      [style.left.px]="x"
      [style.top.px]="y"
      (mousedown)="onDragStart($event)">

      <div class="note-header" (dblclick)="toggleCollapse()">
        <div class="note-author">
          <span class="author-initials">{{ getInitials(author) }}</span>
          <span class="author-name">{{ author }}</span>
        </div>
        <div class="note-header-actions">
          <button class="header-btn" (click)="toggleCollapse()" matTooltip="Collapse/Expand">
            <mat-icon>{{ collapsed ? 'unfold_more' : 'unfold_less' }}</mat-icon>
          </button>
          <button class="header-btn" (click)="onDelete()" matTooltip="Delete">
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>

      <div class="note-content" *ngIf="!collapsed">
        <div class="note-timestamp">{{ formatTime(createdAt) }}</div>
        <div class="note-text" [attr.contenteditable]="!readonly"
          (input)="onContentChange($event)"
          #noteText>
          {{ content }}
        </div>
      </div>

      <div class="resize-handle" *ngIf="!collapsed" (mousedown)="onResizeStart($event)"></div>
    </div>
  `,
  styles: [`
    .sticky-note {
      position: absolute;
      width: 220px;
      min-height: 60px;
      border-radius: 4px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.18);
      z-index: 100;
      cursor: move;
      overflow: hidden;
      animation: popIn 0.2s ease;
    }
    @keyframes popIn {
      from { transform: scale(0.8); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .sticky-note.collapsed { width: auto; min-width: 150px; }
    .note-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 8px;
      background: rgba(0,0,0,0.06);
      cursor: move;
      user-select: none;
    }
    .note-author { display: flex; align-items: center; gap: 6px; }
    .author-initials {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      font-weight: 600;
      color: rgba(0,0,0,0.6);
    }
    .author-name { font-size: 11px; font-weight: 500; color: rgba(0,0,0,0.7); }
    .note-header-actions { display: flex; gap: 2px; }
    .header-btn {
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      background: transparent;
      cursor: pointer;
      border-radius: 3px;
      opacity: 0.6;
      transition: opacity 0.15s;
      padding: 0;
      color: rgba(0,0,0,0.6);
    }
    .header-btn:hover { opacity: 1; background: rgba(0,0,0,0.08); }
    .header-btn mat-icon { font-size: 14px; width: 14px; height: 14px; line-height: 14px; }
    .note-content { padding: 8px 10px; }
    .note-timestamp {
      font-size: 10px;
      color: rgba(0,0,0,0.45);
      margin-bottom: 6px;
    }
    .note-text {
      font-size: 13px;
      line-height: 1.4;
      color: rgba(0,0,0,0.8);
      min-height: 30px;
      outline: none;
      cursor: text;
      word-wrap: break-word;
    }
    .note-text:focus { background: rgba(255,255,255,0.3); border-radius: 2px; padding: 2px 4px; margin: -2px -4px; }
    .resize-handle {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 14px;
      height: 14px;
      cursor: nwse-resize;
      background: linear-gradient(135deg, transparent 50%, rgba(0,0,0,0.15) 50%);
    }
  `]
})
export class StickyNoteComponent implements OnInit, AfterViewInit {
  @Input() id = '';
  @Input() x = 100;
  @Input() y = 100;
  @Input() content = '';
  @Input() author = 'Unknown';
  @Input() color = '#ffeb3b';
  @Input() createdAt = '';
  @Input() readonly = false;

  @Output() positionChange = new EventEmitter<{ id: string; x: number; y: number }>();
  @Output() contentChange = new EventEmitter<{ id: string; content: string }>();
  @Output() delete = new EventEmitter<string>();
  @Output() collapseChange = new EventEmitter<boolean>();

  @ViewChild('noteText') noteTextEl!: ElementRef<HTMLDivElement>;

  collapsed = false;

  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private noteStartX = 0;
  private noteStartY = 0;
  private isResizing = false;
  private resizeStartX = 0;
  private resizeStartY = 0;

  constructor() {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (this.noteTextEl) {
      this.noteTextEl.nativeElement.innerText = this.content;
    }
  }

  onDragStart(event: MouseEvent): void {
    if ((event.target as HTMLElement).closest('.note-header-actions') ||
        (event.target as HTMLElement).closest('.resize-handle')) return;

    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.noteStartX = this.x;
    this.noteStartY = this.y;

    document.addEventListener('mousemove', this.onDragMove);
    document.addEventListener('mouseup', this.onDragEnd);
    event.preventDefault();
  }

  onDragMove = (event: MouseEvent): void => {
    if (!this.isDragging) return;
    this.x = this.noteStartX + (event.clientX - this.dragStartX);
    this.y = this.noteStartY + (event.clientY - this.dragStartY);
  };

  onDragEnd = (): void => {
    this.isDragging = false;
    this.positionChange.emit({ id: this.id, x: this.x, y: this.y });
    document.removeEventListener('mousemove', this.onDragMove);
    document.removeEventListener('mouseup', this.onDragEnd);
  };

  onResizeStart(event: MouseEvent): void {
    this.isResizing = true;
    this.resizeStartX = event.clientX;
    this.resizeStartY = event.clientY;

    document.addEventListener('mousemove', this.onResizeMove);
    document.addEventListener('mouseup', this.onResizeEnd);
    event.preventDefault();
    event.stopPropagation();
  }

  onResizeMove = (event: MouseEvent): void => {
    if (!this.isResizing) return;
    const el = document.querySelector('.sticky-note') as HTMLElement;
    if (el) {
      const dx = event.clientX - this.resizeStartX;
      const dy = event.clientY - this.resizeStartY;
      const newW = Math.max(150, el.offsetWidth + dx);
      const newH = Math.max(60, el.offsetHeight + dy);
      el.style.width = `${newW}px`;
      el.style.height = `${newH}px`;
      this.resizeStartX = event.clientX;
      this.resizeStartY = event.clientY;
    }
  };

  onResizeEnd = (): void => {
    this.isResizing = false;
    document.removeEventListener('mousemove', this.onResizeMove);
    document.removeEventListener('mouseup', this.onResizeEnd);
  };

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
    this.collapseChange.emit(this.collapsed);
  }

  onContentChange(event: Event): void {
    const el = event.target as HTMLElement;
    this.contentChange.emit({ id: this.id, content: el.innerText });
  }

  onDelete(): void {
    this.delete.emit(this.id);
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
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }
}
