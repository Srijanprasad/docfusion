import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

export interface PageThumbnail {
  index: number;
  pageNumber: number;
  thumbnailUrl?: string;
  selected: boolean;
}

export interface PageManagerData {
  pages: PageThumbnail[];
  totalPages: number;
}

@Component({
  selector: 'df-page-manager-dialog',
  standalone: false,
  template: `
    <div class="page-manager-dialog">
      <div class="page-manager-header">
        <h2 mat-dialog-title>Page Manager</h2>
        <button mat-icon-button (click)="onClose()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="toolbar">
        <button mat-stroked-button (click)="extractPages()"
          [disabled]="!hasSelection">
          <mat-icon>file_download</mat-icon> Extract
        </button>
        <button mat-stroked-button color="warn" (click)="deletePages()"
          [disabled]="!hasSelection">
          <mat-icon>delete</mat-icon> Delete
        </button>
        <button mat-stroked-button (click)="duplicatePages()"
          [disabled]="!hasSelection">
          <mat-icon>content_copy</mat-icon> Duplicate
        </button>

        <span class="toolbar-separator"></span>

        <button mat-icon-button (click)="rotateCW()" matTooltip="Rotate CW"
          [disabled]="!hasSelection">
          <mat-icon>rotate_right</mat-icon>
        </button>
        <button mat-icon-button (click)="rotateCCW()" matTooltip="Rotate CCW"
          [disabled]="!hasSelection">
          <mat-icon>rotate_left</mat-icon>
        </button>

        <span class="toolbar-separator"></span>

        <button mat-stroked-button (click)="insertBlank()">
          <mat-icon>note_add</mat-icon> Insert Blank
        </button>
        <button mat-stroked-button (click)="insertFromImage()">
          <mat-icon>image</mat-icon> Insert from Image
        </button>

        <span class="flex-spacer"></span>

        <mat-checkbox [checked]="allSelected" (change)="toggleSelectAll($event.checked)"
          [indeterminate]="someSelected">
          Select All
        </mat-checkbox>
      </div>

      <mat-dialog-content>
        <div class="progress-bar" *ngIf="isProcessing">
          <mat-progress-bar mode="indeterminate"></mat-progress-bar>
        </div>

        <div class="pages-grid"
          cdkDropList
          (cdkDropListDropped)="onDrop($event)">
          <div *ngFor="let page of pages" class="page-item"
            cdkDrag
            [class.selected]="page.selected">
            <div class="page-checkbox">
              <mat-checkbox [checked]="page.selected"
                (change)="togglePage(page)"></mat-checkbox>
            </div>
            <div class="page-thumbnail" (dblclick)="goToPage(page)">
              <img *ngIf="page.thumbnailUrl" [src]="page.thumbnailUrl"
                [alt]="'Page ' + page.pageNumber">
              <div class="no-thumb" *ngIf="!page.thumbnailUrl">
                <mat-icon>picture_as_pdf</mat-icon>
              </div>
            </div>
            <div class="page-label">Page {{ page.pageNumber }}</div>
            <div class="drag-handle" cdkDragHandle>
              <mat-icon>drag_indicator</mat-icon>
            </div>
          </div>
        </div>

        <div class="empty-state" *ngIf="!pages.length">
          <mat-icon>auto_stories</mat-icon>
          <p>No pages</p>
        </div>
      </mat-dialog-content>

      <div class="footer">
        <span class="page-count">{{ pages.length }} pages</span>
      </div>
    </div>
  `,
  styles: [`
    .page-manager-dialog {
      min-width: 720px;
      min-height: 500px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .page-manager-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-right: 8px;
    }
    .page-manager-header h2 { margin: 0; }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      background: var(--surface-bg, #fafafa);
      border-bottom: 1px solid var(--border-color, #e0e0e0);
      flex-wrap: wrap;
    }
    .toolbar-separator {
      width: 1px;
      height: 24px;
      background: var(--border-color, #e0e0e0);
      margin: 0 4px;
    }
    .flex-spacer { flex: 1; }
    mat-dialog-content {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
    }
    .progress-bar { margin-bottom: 12px; }
    .pages-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 12px;
    }
    .page-item {
      position: relative;
      border: 2px solid transparent;
      border-radius: 8px;
      padding: 8px;
      background: var(--card-bg, #fff);
      transition: border-color 0.15s, box-shadow 0.15s;
      cursor: pointer;
    }
    .page-item:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .page-item.selected {
      border-color: var(--primary, #1976d2);
      background: rgba(25,118,210,0.04);
    }
    .page-item.cdk-drag-preview {
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      opacity: 0.9;
    }
    .page-item.cdk-drag-placeholder { opacity: 0.3; }
    .page-checkbox {
      position: absolute;
      top: 4px;
      left: 4px;
      z-index: 2;
    }
    .page-thumbnail {
      aspect-ratio: 210 / 297;
      background: var(--surface-bg, #f5f5f5);
      border-radius: 4px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 4px;
    }
    .page-thumbnail img { width: 100%; height: 100%; object-fit: cover; }
    .no-thumb {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-hint, #999);
    }
    .no-thumb mat-icon { font-size: 32px; width: 32px; height: 32px; }
    .page-label {
      text-align: center;
      font-size: 12px;
      font-weight: 500;
      color: var(--text-secondary, #666);
    }
    .drag-handle {
      position: absolute;
      top: 4px;
      right: 4px;
      cursor: grab;
      color: var(--text-hint, #999);
      opacity: 0;
      transition: opacity 0.15s;
    }
    .page-item:hover .drag-handle { opacity: 1; }
    .drag-handle:active { cursor: grabbing; }
    .drag-handle mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px;
      color: var(--text-hint, #999);
    }
    .empty-state mat-icon { font-size: 64px; width: 64px; height: 64px; margin-bottom: 12px; }
    .footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 8px 16px;
      border-top: 1px solid var(--border-color, #e0e0e0);
      font-size: 13px;
      color: var(--text-secondary, #666);
    }
  `]
})
export class PageManagerDialogComponent {
  pages: PageThumbnail[];
  isProcessing = false;

  constructor(
    public dialogRef: MatDialogRef<PageManagerDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PageManagerData
  ) {
    this.pages = [...data.pages];
  }

  get hasSelection(): boolean {
    return this.pages.some(p => p.selected);
  }

  get allSelected(): boolean {
    return this.pages.length > 0 && this.pages.every(p => p.selected);
  }

  get someSelected(): boolean {
    return this.pages.some(p => p.selected) && !this.allSelected;
  }

  togglePage(page: PageThumbnail): void {
    page.selected = !page.selected;
  }

  toggleSelectAll(checked: boolean): void {
    this.pages.forEach(p => p.selected = checked);
  }

  onDrop(event: CdkDragDrop<PageThumbnail[]>): void {
    moveItemInArray(this.pages, event.previousIndex, event.currentIndex);
    this.pages = this.pages.map((p, i) => ({ ...p, index: i }));
  }

  extractPages(): void {
    const selected = this.pages.filter(p => p.selected);
    if (selected.length) {
      this.isProcessing = true;
      setTimeout(() => {
        this.isProcessing = false;
        this.dialogRef.close({ action: 'extract', pages: selected.map(p => p.pageNumber) });
      }, 500);
    }
  }

  deletePages(): void {
    const selected = this.pages.filter(p => p.selected);
    if (!selected.length) return;
    const count = selected.length;
    const confirmed = confirm(`Delete ${count} page${count > 1 ? 's' : ''}? This action cannot be undone.`);
    if (confirmed) {
      this.isProcessing = true;
      setTimeout(() => {
        this.isProcessing = false;
        this.dialogRef.close({ action: 'delete', pages: selected.map(p => p.pageNumber) });
      }, 500);
    }
  }

  duplicatePages(): void {
    const selected = this.pages.filter(p => p.selected);
    if (selected.length) {
      this.isProcessing = true;
      setTimeout(() => {
        this.isProcessing = false;
        this.dialogRef.close({ action: 'duplicate', pages: selected.map(p => p.pageNumber) });
      }, 500);
    }
  }

  rotateCW(): void {
    const selected = this.pages.filter(p => p.selected);
    if (selected.length) {
      this.dialogRef.close({ action: 'rotateCW', pages: selected.map(p => p.pageNumber) });
    }
  }

  rotateCCW(): void {
    const selected = this.pages.filter(p => p.selected);
    if (selected.length) {
      this.dialogRef.close({ action: 'rotateCCW', pages: selected.map(p => p.pageNumber) });
    }
  }

  insertBlank(): void {
    this.dialogRef.close({ action: 'insertBlank' });
  }

  insertFromImage(): void {
    this.dialogRef.close({ action: 'insertFromImage' });
  }

  goToPage(page: PageThumbnail): void {
    this.dialogRef.close({ action: 'goToPage', page: page.pageNumber });
  }

  onClose(): void {
    this.dialogRef.close({ action: 'close', pages: this.pages.map(p => ({
      index: p.index,
      pageNumber: p.pageNumber
    })) });
  }
}
