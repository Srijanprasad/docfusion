import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

interface DocumentMetadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  pageCount: number;
  pdfVersion: string;
  fileSize: string;
  createdDate: string;
  modifiedDate: string;
}

@Component({
  selector: 'df-document-metadata',
  standalone: false,
  template: `
    <mat-card class="metadata-card">
      <mat-card-header>
        <mat-icon mat-card-avatar class="header-icon">info</mat-icon>
        <mat-card-title>Document Information</mat-card-title>
        <mat-card-subtitle>PDF metadata and properties</mat-card-subtitle>
      </mat-card-header>

      <mat-divider></mat-divider>

      <mat-card-content>
        <table class="metadata-table" *ngIf="metadata">
          <tr>
            <td class="label">Title</td>
            <td class="value">{{ metadata.title || '—' }}</td>
          </tr>
          <tr>
            <td class="label">Author</td>
            <td class="value">{{ metadata.author || '—' }}</td>
          </tr>
          <tr>
            <td class="label">Subject</td>
            <td class="value">{{ metadata.subject || '—' }}</td>
          </tr>
          <tr>
            <td class="label">Keywords</td>
            <td class="value">{{ metadata.keywords || '—' }}</td>
          </tr>
          <tr>
            <td class="label">Pages</td>
            <td class="value">{{ metadata.pageCount }}</td>
          </tr>
          <tr>
            <td class="label">PDF Version</td>
            <td class="value">{{ metadata.pdfVersion || '—' }}</td>
          </tr>
          <tr>
            <td class="label">File Size</td>
            <td class="value">{{ metadata.fileSize || '—' }}</td>
          </tr>
          <tr>
            <td class="label">Created</td>
            <td class="value">{{ metadata.createdDate || '—' }}</td>
          </tr>
          <tr>
            <td class="label">Modified</td>
            <td class="value">{{ metadata.modifiedDate || '—' }}</td>
          </tr>
        </table>

        <div class="no-data" *ngIf="!metadata">
          <mat-icon>description</mat-icon>
          <p>No document metadata available</p>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .metadata-card {
      max-width: 600px;
      margin: 24px auto;
    }
    .header-icon {
      color: var(--primary, #1976d2);
    }
    .metadata-table {
      width: 100%;
      border-collapse: collapse;
    }
    .metadata-table tr {
      border-bottom: 1px solid var(--border-color, #f0f0f0);
    }
    .metadata-table tr:last-child {
      border-bottom: none;
    }
    .label {
      width: 140px;
      padding: 12px 16px 12px 0;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-secondary, #666);
      white-space: nowrap;
      vertical-align: top;
    }
    .value {
      padding: 12px 0;
      font-size: 14px;
      color: var(--text-primary, #212121);
    }
    .no-data {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px;
      color: var(--text-secondary, #666);
      gap: 12px;
    }
    .no-data mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      opacity: 0.4;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DocumentMetadataComponent {
  @Input() metadata: DocumentMetadata | null = null;
}
