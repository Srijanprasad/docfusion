import { Component, Input } from '@angular/core';

@Component({
  selector: 'df-file-icon',
  template: `
    <div class="file-icon" [class]="typeClass">
      <mat-icon class="file-icon-icon">{{ icon }}</mat-icon>
      <span class="file-icon-label" *ngIf="showLabel">{{ extension }}</span>
    </div>
  `,
  styles: [`
    .file-icon {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: 8px;
      background: var(--surface-ground);
    }
    .file-icon-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }
    .file-icon-label {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      margin-top: 2px;
    }
  `],
  standalone: false
})
export class FileIconComponent {
  @Input() fileType = '';
  @Input() showLabel = false;

  get extension(): string {
    return this.fileType.replace('application/', '');
  }

  get icon(): string {
    const type = this.fileType.toUpperCase();
    if (type.includes('PDF')) return 'picture_as_pdf';
    if (type.includes('WORD') || type.includes('DOC')) return 'description';
    if (type.includes('EXCEL') || type.includes('XLS') || type.includes('SHEET')) return 'table_chart';
    if (type.includes('PPT') || type.includes('POWERPOINT') || type.includes('SLIDE')) return 'slideshow';
    if (type.includes('IMAGE') || type.includes('JPEG') || type.includes('PNG') || type.includes('WEBP')) return 'image';
    if (type.includes('TEXT') || type.includes('TXT')) return 'article';
    return 'insert_drive_file';
  }

  get typeClass(): string {
    const type = this.fileType.toUpperCase();
    if (type.includes('PDF')) return 'pdf-type';
    if (type.includes('WORD') || type.includes('DOC')) return 'doc-type';
    if (type.includes('EXCEL') || type.includes('XLS') || type.includes('SHEET')) return 'xls-type';
    if (type.includes('IMAGE')) return 'img-type';
    return '';
  }
}
