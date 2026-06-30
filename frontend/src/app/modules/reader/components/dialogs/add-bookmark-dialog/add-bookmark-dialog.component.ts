import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup, Validators } from '@angular/forms';

export interface BookmarkFolder {
  id: string;
  name: string;
}

export interface BookmarkData {
  title?: string;
  page: number;
  totalPages: number;
  color?: string;
  folderId?: string;
  description?: string;
  tags?: string[];
  pinned?: boolean;
  folders?: BookmarkFolder[];
}

const PRESET_COLORS = [
  '#f44336', '#e91e63', '#9c27b0', '#673ab7',
  '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4',
  '#009688', '#4caf50', '#8bc34a', '#cddc39',
  '#ffeb3b', '#ffc107', '#ff9800', '#ff5722',
  '#795548', '#607d8b', '#000000', '#ffffff'
];

@Component({
  selector: 'df-add-bookmark-dialog',
  standalone: false,
  template: `
    <div class="add-bookmark-dialog">
      <h2 mat-dialog-title>{{ data.title ? 'Edit Bookmark' : 'Add Bookmark' }}</h2>

      <mat-dialog-content>
        <form [formGroup]="bookmarkForm">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title" placeholder="Page {{ data.page }}">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Page</mat-label>
            <input matInput type="number" formControlName="page"
              min="1" [max]="data.totalPages">
            <mat-error *ngIf="bookmarkForm.get('page')?.hasError('min')">Minimum page is 1</mat-error>
            <mat-error *ngIf="bookmarkForm.get('page')?.hasError('max')">Maximum page is {{ data.totalPages }}</mat-error>
          </mat-form-field>

          <div class="color-picker-section">
            <label class="section-label">Color</label>
            <div class="color-grid">
              <button *ngFor="let c of presetColors" type="button"
                class="color-swatch"
                [style.background]="c"
                [class.selected]="selectedColor === c"
                [class.white-swatch]="c === '#ffffff'"
                (click)="selectColor(c)"
                matTooltip="{{ c }}">
              </button>
            </div>
          </div>

          <mat-form-field appearance="outline" class="full-width" *ngIf="data.folders && data.folders.length">
            <mat-label>Folder</mat-label>
            <mat-select formControlName="folderId">
              <mat-option [value]="null">None</mat-option>
              <mat-option *ngFor="let f of data.folders" [value]="f.id">{{ f.name }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3"></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Tags (comma-separated)</mat-label>
            <input matInput formControlName="tags" placeholder="important, reference, review">
          </mat-form-field>

          <div class="pinned-toggle">
            <mat-slide-toggle formControlName="pinned">Pinned bookmark</mat-slide-toggle>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="onSave()"
          [disabled]="bookmarkForm.invalid">Save</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .add-bookmark-dialog { min-width: 420px; }
    .full-width { width: 100%; margin-bottom: 4px; }
    .section-label {
      display: block;
      font-size: 12px;
      color: var(--text-secondary, #666);
      margin-bottom: 8px;
    }
    .color-picker-section { margin: 8px 0 16px; }
    .color-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .color-swatch {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid transparent;
      cursor: pointer;
      transition: transform 0.15s, border-color 0.15s;
      padding: 0;
    }
    .color-swatch:hover { transform: scale(1.15); }
    .color-swatch.selected { border-color: var(--primary, #1976d2); transform: scale(1.15); }
    .color-swatch.white-swatch { border-color: #ccc; }
    .color-swatch.white-swatch.selected { border-color: var(--primary, #1976d2); }
    .pinned-toggle { margin: 16px 0 0; }
  `]
})
export class AddBookmarkDialogComponent {
  presetColors = PRESET_COLORS;
  selectedColor = this.data.color || PRESET_COLORS[4];

  bookmarkForm = new FormGroup({
    title: new FormControl(this.data.title || `Page ${this.data.page}`),
    page: new FormControl(this.data.page, [
      Validators.required,
      Validators.min(1),
      Validators.max(this.data.totalPages)
    ]),
    folderId: new FormControl(this.data.folderId || null),
    description: new FormControl(this.data.description || ''),
    tags: new FormControl(this.data.tags?.join(', ') || ''),
    pinned: new FormControl(this.data.pinned || false)
  });

  constructor(
    public dialogRef: MatDialogRef<AddBookmarkDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BookmarkData
  ) {}

  selectColor(color: string): void {
    this.selectedColor = color;
  }

  onSave(): void {
    if (this.bookmarkForm.valid) {
      const value = this.bookmarkForm.value;
      this.dialogRef.close({
        title: value.title,
        page: value.page,
        color: this.selectedColor,
        folderId: value.folderId || undefined,
        description: value.description,
        tags: value.tags ? value.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
        pinned: value.pinned
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
