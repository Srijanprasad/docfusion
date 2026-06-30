import { Component, OnInit } from '@angular/core';
import { DocumentService } from '../../../core/services/document.service';
import { Observable } from 'rxjs';
import { Document } from '../../../core/models/document.model';

@Component({
  standalone: false,
  template: `
    <div class="documents-page">
      <df-page-header title="Documents" subtitle="Manage your document library">
        <button mat-raised-button color="primary" (click)="openUpload()">
          <mat-icon>upload_file</mat-icon> Upload Document
        </button>
      </df-page-header>

      <div class="document-toolbar">
        <mat-form-field appearance="outline" class="search-field">
          <mat-icon matPrefix>search</mat-icon>
          <input matInput placeholder="Search documents..." (input)="onSearch($event)">
        </mat-form-field>

        <div class="document-filters">
          <mat-chip-set>
            <mat-chip>All</mat-chip>
            <mat-chip>PDF</mat-chip>
            <mat-chip>Documents</mat-chip>
            <mat-chip>Images</mat-chip>
            <mat-chip>Favorites</mat-chip>
          </mat-chip-set>
        </div>
      </div>

      <df-empty-state
        *ngIf="(documents$ | async)?.length === 0"
        icon="description"
        title="No documents yet"
        message="Upload your first document to get started">
        <button mat-raised-button color="primary" (click)="openUpload()">
          <mat-icon>upload_file</mat-icon> Upload Document
        </button>
      </df-empty-state>

      <div class="document-grid" *ngIf="(documents$ | async)?.length">
        <mat-card *ngFor="let doc of documents$ | async" class="document-card" [routerLink]="['/reader', doc.id]">
          <mat-card-header>
            <mat-icon mat-card-avatar>{{ getFileIcon(doc.fileType) }}</mat-icon>
            <mat-card-title>{{ doc.name }}</mat-card-title>
            <mat-card-subtitle>{{ doc.fileType }} | {{ doc.fileSize | fileSize }} | {{ doc.pageCount || '?' }} pages</mat-card-subtitle>
          </mat-card-header>
          <mat-card-actions>
            <button mat-icon-button (click)="toggleFavorite(doc)" [color]="doc.favorite ? 'warn' : ''">
              <mat-icon>{{ doc.favorite ? 'favorite' : 'favorite_border' }}</mat-icon>
            </button>
            <span class="flex-spacer"></span>
            <button mat-icon-button [matMenuTriggerFor]="menu"><mat-icon>more_vert</mat-icon></button>
            <mat-menu #menu="matMenu">
              <button mat-menu-item [routerLink]="['/reader', doc.id]"><mat-icon>visibility</mat-icon> Open</button>
              <button mat-menu-item><mat-icon>info</mat-icon> Details</button>
              <button mat-menu-item><mat-icon>share</mat-icon> Share</button>
              <mat-divider></mat-divider>
              <button mat-menu-item color="warn"><mat-icon color="warn">delete</mat-icon> Delete</button>
            </mat-menu>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .document-toolbar { margin-bottom: 24px; }
    .search-field { width: 100%; max-width: 400px; }
    .document-filters { margin-top: 12px; }
    .document-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
    .document-card { cursor: pointer; transition: box-shadow var(--transition-fast); }
    .document-card:hover { box-shadow: var(--shadow-md); }
    .flex-spacer { flex: 1; }
  `]
})
export class DocumentListComponent implements OnInit {
  documents$!: Observable<Document[]>;

  constructor(private documentService: DocumentService) {}

  ngOnInit(): void {
    this.documents$ = this.documentService.getDocuments().pipe(
      (resp) => resp
    ) as any;
  }

  openUpload(): void {
    // TODO: implement upload dialog
  }

  onSearch(_event: Event): void {
    // TODO: implement search filtering
  }

  toggleFavorite(doc: Document): void {
    this.documentService.toggleFavorite(doc.id).subscribe();
  }

  getFileIcon(fileType: string): string {
    const icons: Record<string, string> = {
      PDF: 'picture_as_pdf', DOCX: 'description', XLSX: 'table_chart',
      PPTX: 'slideshow', TXT: 'article', JPEG: 'image', PNG: 'image'
    };
    return icons[fileType] || 'insert_drive_file';
  }
}
