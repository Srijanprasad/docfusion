import { Pipe, PipeTransform } from '@angular/core';
import { FileType } from '../../core/models/document.model';

@Pipe({ name: 'fileIcon', standalone: false })
export class FileIconPipe implements PipeTransform {
  transform(fileType: FileType | string | undefined | null): string {
    const type = (fileType || '').toUpperCase();
    const icons: Record<string, string> = {
      PDF: 'picture_as_pdf',
      DOCX: 'description',
      XLSX: 'table_chart',
      PPTX: 'slideshow',
      TXT: 'article',
      RTF: 'article',
      HTML: 'code',
      MARKDOWN: 'article',
      EPUB: 'book',
      CBZ: 'comic_bubble',
      CBR: 'comic_bubble',
      JPEG: 'image',
      PNG: 'image',
      WEBP: 'image',
      TIFF: 'image',
      BMP: 'image',
      GIF: 'gif'
    };
    return icons[type] || 'insert_drive_file';
  }
}
