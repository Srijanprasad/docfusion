import { Component, ChangeDetectionStrategy, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'df-signature-manager',
  standalone: false,
  template: `
    <div class="signature-manager">
      <div class="header">
        <h1>Signature Manager</h1>
        <button mat-raised-button color="primary" (click)="createSignature()">
          <mat-icon>draw</mat-icon>
          New Signature
        </button>
      </div>

      <div class="signatures-list" *ngIf="signatures.length; else emptyState">
        <mat-card *ngFor="let sig of signatures; let i = index" class="signature-card">
          <img [src]="sig" alt="Signature {{ i + 1 }}" class="signature-preview">
          <button mat-icon-button color="warn" (click)="deleteSignature(i)" matTooltip="Delete signature">
            <mat-icon>delete</mat-icon>
          </button>
        </mat-card>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">
          <mat-icon class="empty-icon">draw</mat-icon>
          <p>No saved signatures</p>
          <p class="hint">Click "New Signature" to create one</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .signature-manager {
      padding: 24px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 500;
    }
    .signatures-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
    }
    .signature-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px;
    }
    .signature-preview {
      width: 100%;
      height: 80px;
      object-fit: contain;
      border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 4px;
    }
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 300px;
      color: var(--text-secondary, #666);
    }
    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      opacity: 0.4;
      margin-bottom: 16px;
    }
    .hint {
      font-size: 13px;
      margin-top: 4px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SignatureManagerComponent {
  signatures: string[] = [];

  constructor(private dialog: MatDialog) {}

  createSignature(): void {
    const dialogRef = this.dialog.open(SignaturePadDialogComponent, {
      width: '500px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((result: string | null) => {
      if (result) {
        this.signatures = [...this.signatures, result];
      }
    });
  }

  deleteSignature(index: number): void {
    this.signatures = this.signatures.filter((_, i) => i !== index);
  }
}

@Component({
  selector: 'df-signature-pad-dialog',
  standalone: false,
  template: `
    <h2 mat-dialog-title>Draw your signature</h2>
    <mat-dialog-content>
      <df-signature-pad (save)="onSave($event)" (cancel)="onCancel()"></df-signature-pad>
    </mat-dialog-content>
  `,
  styles: [`
    mat-dialog-content {
      overflow: hidden;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SignaturePadDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<SignaturePadDialogComponent>
  ) {}

  onSave(data: string): void {
    this.dialogRef.close(data);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}
