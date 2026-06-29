import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CollaborationService } from '../../services/collaboration.service';

@Component({
  selector: 'df-share-dialog',
  standalone: false,
  template: `
    <div class="share-dialog">
      <h2 mat-dialog-title>Share Document</h2>

      <mat-dialog-content>
        <div class="share-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>User ID or Email</mat-label>
            <input matInput [(ngModel)]="sharedWith" placeholder="Enter user ID or email">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Permission</mat-label>
            <mat-select [(ngModel)]="permission">
              <mat-option value="VIEW">View only</mat-option>
              <mat-option value="ANNOTATE">View & Annotate</mat-option>
              <mat-option value="EDIT">Edit</mat-option>
              <mat-option value="ADMIN">Admin</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Message (optional)</mat-label>
            <textarea matInput [(ngModel)]="message" rows="2"
              placeholder="Add a message to the invitation"></textarea>
          </mat-form-field>
        </div>

        <div *ngIf="success" class="success-message">
          <mat-icon>check_circle</mat-icon> Document shared successfully
        </div>

        <div *ngIf="error" class="error-message">
          <mat-icon>error</mat-icon> {{ error }}
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="dialogRef.close()">Cancel</button>
        <button mat-raised-button color="primary" (click)="share()"
          [disabled]="!sharedWith || loading">
          <mat-icon>share</mat-icon> Share
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .share-dialog { min-width: 440px; }
    .share-form { display: flex; flex-direction: column; gap: 16px; padding: 8px 0; }
    .full-width { width: 100%; }
    .success-message {
      display: flex; align-items: center; gap: 8px;
      color: #2e7d32; font-size: 14px; margin-top: 8px;
    }
    .error-message {
      display: flex; align-items: center; gap: 8px;
      color: #c62828; font-size: 14px; margin-top: 8px;
    }
  `]
})
export class ShareDialogComponent implements OnInit {
  sharedWith = '';
  permission = 'VIEW';
  message = '';
  loading = false;
  success = false;
  error = '';

  constructor(
    public dialogRef: MatDialogRef<ShareDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { documentId: string },
    private collabService: CollaborationService
  ) {}

  ngOnInit(): void {}

  share(): void {
    if (!this.sharedWith.trim()) return;
    this.loading = true;
    this.error = '';
    this.success = false;

    this.collabService.shareDocument(
      this.data.documentId,
      this.sharedWith.trim(),
      this.permission,
      this.message || undefined
    ).subscribe({
      next: () => {
        this.success = true;
        this.loading = false;
        setTimeout(() => this.dialogRef.close(true), 1500);
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to share document';
        this.loading = false;
      }
    });
  }
}
