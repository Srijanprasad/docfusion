import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup } from '@angular/forms';

export interface SecurityInfo {
  encrypted: boolean;
  printing: boolean;
  modifying: boolean;
  copying: boolean;
  annotating: boolean;
  fillingForms: boolean;
  extracting: boolean;
  assembling: boolean;
}

export interface FontInfo {
  name: string;
  type: string;
  embedded: boolean;
  subset: boolean;
}

export interface DocumentInfoData {
  title: string;
  author: string;
  subject: string;
  keywords: string[];
  description: string;
  filePath: string;
  fileSize: number;
  pdfVersion: string;
  pageCount: number;
  created: Date;
  modified: Date;
  security: SecurityInfo;
  fonts: FontInfo[];
  creator: string;
  producer: string;
}

@Component({
  selector: 'df-document-info-dialog',
  standalone: false,
  template: `
    <div class="document-info-dialog">
      <h2 mat-dialog-title>Document Properties</h2>

      <mat-dialog-content>
        <mat-tab-group>
          <mat-tab label="Description">
            <div class="tab-content">
              <form [formGroup]="infoForm">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Title</mat-label>
                  <input matInput formControlName="title">
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Author</mat-label>
                  <input matInput formControlName="author">
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Subject</mat-label>
                  <input matInput formControlName="subject">
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Keywords</mat-label>
                  <input matInput formControlName="keywords" placeholder="comma-separated">
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Description</mat-label>
                  <textarea matInput formControlName="description" rows="3"></textarea>
                </mat-form-field>
              </form>

              <mat-divider></mat-divider>

              <div class="info-grid">
                <div class="info-item">
                  <span class="info-label">Source</span>
                  <span class="info-value file-path" [title]="data.filePath">{{ data.filePath }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">File Size</span>
                  <span class="info-value">{{ formatFileSize(data.fileSize) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">PDF Version</span>
                  <span class="info-value">{{ data.pdfVersion }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Pages</span>
                  <span class="info-value">{{ data.pageCount }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Created</span>
                  <span class="info-value">{{ data.created | date:'medium' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Modified</span>
                  <span class="info-value">{{ data.modified | date:'medium' }}</span>
                </div>
              </div>
            </div>
          </mat-tab>

          <mat-tab label="Security">
            <div class="tab-content">
              <div class="security-section">
                <div class="security-status">
                  <mat-icon [class.encrypted]="data.security.encrypted" [class.unencrypted]="!data.security.encrypted">
                    {{ data.security.encrypted ? 'lock' : 'lock_open' }}
                  </mat-icon>
                  <span>{{ data.security.encrypted ? 'Document is encrypted' : 'Document is not encrypted' }}</span>
                </div>

                <mat-divider></mat-divider>

                <h3>Permissions</h3>
                <div class="permissions-grid">
                  <div class="permission-item">
                    <mat-icon [class.allowed]="data.security.printing" [class.denied]="!data.security.printing">
                      {{ data.security.printing ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                    <span>Printing</span>
                  </div>
                  <div class="permission-item">
                    <mat-icon [class.allowed]="data.security.modifying" [class.denied]="!data.security.modifying">
                      {{ data.security.modifying ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                    <span>Modifying</span>
                  </div>
                  <div class="permission-item">
                    <mat-icon [class.allowed]="data.security.copying" [class.denied]="!data.security.copying">
                      {{ data.security.copying ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                    <span>Copying</span>
                  </div>
                  <div class="permission-item">
                    <mat-icon [class.allowed]="data.security.annotating" [class.denied]="!data.security.annotating">
                      {{ data.security.annotating ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                    <span>Annotating</span>
                  </div>
                  <div class="permission-item">
                    <mat-icon [class.allowed]="data.security.fillingForms" [class.denied]="!data.security.fillingForms">
                      {{ data.security.fillingForms ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                    <span>Filling Forms</span>
                  </div>
                  <div class="permission-item">
                    <mat-icon [class.allowed]="data.security.extracting" [class.denied]="!data.security.extracting">
                      {{ data.security.extracting ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                    <span>Content Extraction</span>
                  </div>
                  <div class="permission-item">
                    <mat-icon [class.allowed]="data.security.assembling" [class.denied]="!data.security.assembling">
                      {{ data.security.assembling ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                    <span>Document Assembly</span>
                  </div>
                </div>
              </div>
            </div>
          </mat-tab>

          <mat-tab label="Fonts">
            <div class="tab-content">
              <div class="fonts-list">
                <div *ngFor="let font of data.fonts" class="font-item">
                  <div class="font-name">{{ font.name }}</div>
                  <div class="font-meta">
                    <span class="font-type">{{ font.type }}</span>
                    <span *ngIf="font.embedded" class="font-badge embedded">Embedded</span>
                    <span *ngIf="font.subset" class="font-badge subset">Subset</span>
                  </div>
                </div>
                <div *ngIf="!data.fonts.length" class="no-fonts">No font information available</div>
              </div>
            </div>
          </mat-tab>

          <mat-tab label="Advanced">
            <div class="tab-content">
              <div class="info-grid">
                <div class="info-item">
                  <span class="info-label">Creator</span>
                  <span class="info-value">{{ data.creator || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Producer</span>
                  <span class="info-value">{{ data.producer || 'N/A' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">PDF Version</span>
                  <span class="info-value">{{ data.pdfVersion }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Total Pages</span>
                  <span class="info-value">{{ data.pageCount }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Created</span>
                  <span class="info-value">{{ data.created | date:'medium' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Modified</span>
                  <span class="info-value">{{ data.modified | date:'medium' }}</span>
                </div>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="onSave()">Save</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .document-info-dialog { min-width: 560px; min-height: 400px; }
    .tab-content { padding: 16px 0; }
    .full-width { width: 100%; margin-bottom: 4px; }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 16px;
    }
    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .info-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--text-secondary, #666);
      letter-spacing: 0.5px;
    }
    .info-value {
      font-size: 14px;
      color: var(--text-primary, #333);
    }
    .file-path {
      font-size: 12px;
      word-break: break-all;
      font-family: monospace;
    }
    .security-section { padding: 8px 0; }
    .security-status {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      margin-bottom: 16px;
    }
    .security-status .encrypted { color: #4caf50; }
    .security-status .unencrypted { color: #ff9800; }
    .permissions-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 12px;
    }
    .permission-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }
    .permission-item .allowed { color: #4caf50; }
    .permission-item .denied { color: #f44336; }
    .fonts-list { display: flex; flex-direction: column; gap: 8px; }
    .font-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      background: var(--surface-bg, #f5f5f5);
      border-radius: 6px;
    }
    .font-name { font-weight: 500; font-size: 14px; }
    .font-meta { display: flex; align-items: center; gap: 8px; }
    .font-type { font-size: 12px; color: var(--text-secondary, #666); }
    .font-badge {
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 500;
    }
    .font-badge.embedded { background: #e3f2fd; color: #1565c0; }
    .font-badge.subset { background: #fce4ec; color: #c62828; }
    .no-fonts { text-align: center; color: var(--text-secondary, #666); padding: 24px; }
  `]
})
export class DocumentInfoDialogComponent {
  infoForm = new FormGroup({
    title: new FormControl(this.data.title),
    author: new FormControl(this.data.author),
    subject: new FormControl(this.data.subject),
    keywords: new FormControl(this.data.keywords?.join(', ') || ''),
    description: new FormControl(this.data.description)
  });

  constructor(
    public dialogRef: MatDialogRef<DocumentInfoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DocumentInfoData
  ) {}

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  onSave(): void {
    if (this.infoForm.valid) {
      const value = this.infoForm.value;
      this.dialogRef.close({
        title: value.title,
        author: value.author,
        subject: value.subject,
        keywords: value.keywords ? value.keywords.split(',').map((k: string) => k.trim()).filter(Boolean) : [],
        description: value.description
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
