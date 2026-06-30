import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, Validators } from '@angular/forms';

export interface GoToPageData {
  currentPage: number;
  totalPages: number;
}

@Component({
  selector: 'df-go-to-page-dialog',
  standalone: false,
  template: `
    <div class="go-to-page-dialog">
      <h2 mat-dialog-title>Go to Page</h2>

      <mat-dialog-content>
        <p class="page-info">
          Current: <strong>{{ data.currentPage }}</strong> of
          <strong>{{ data.totalPages }}</strong> pages
        </p>

        <mat-form-field appearance="outline" class="page-field">
          <mat-label>Page number</mat-label>
          <input matInput type="number" [formControl]="pageControl"
            min="1" [max]="data.totalPages" (keydown.enter)="onGo()" autofocus>
          <mat-error *ngIf="pageControl.hasError('required')">Page number is required</mat-error>
          <mat-error *ngIf="pageControl.hasError('min')">Minimum page is 1</mat-error>
          <mat-error *ngIf="pageControl.hasError('max')">Maximum page is {{ data.totalPages }}</mat-error>
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="onGo()"
          [disabled]="pageControl.invalid">Go</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .go-to-page-dialog { min-width: 320px; }
    .page-info {
      text-align: center;
      margin-bottom: 16px;
      color: var(--text-secondary, #666);
      font-size: 14px;
    }
    .page-field { width: 100%; }
  `]
})
export class GoToPageDialogComponent {
  pageControl = new FormControl(this.data.currentPage, [
    Validators.required,
    Validators.min(1),
    Validators.max(this.data.totalPages)
  ]);

  constructor(
    public dialogRef: MatDialogRef<GoToPageDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: GoToPageData
  ) {}

  onGo(): void {
    if (this.pageControl.valid) {
      this.dialogRef.close(this.pageControl.value);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
