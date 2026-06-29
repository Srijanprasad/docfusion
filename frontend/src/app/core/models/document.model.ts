export type FileType = 'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'TXT' | 'RTF' | 'HTML' | 'MARKDOWN'
  | 'EPUB' | 'CBZ' | 'CBR' | 'JPEG' | 'PNG' | 'WEBP' | 'TIFF' | 'BMP' | 'GIF';

export type DocumentStatus = 'ACTIVE' | 'ARCHIVED' | 'DELETED' | 'PROCESSING' | 'ERROR' | 'PENDING';

export interface Document {
  id: string;
  name: string;
  originalName: string;
  fileType: FileType;
  filePath: string;
  thumbnailPath?: string;
  fileSize: number;
  pageCount?: number;
  sha256Hash?: string;
  mimeType?: string;
  author?: string;
  subject?: string;
  description?: string;
  keywords?: string;
  status: DocumentStatus;
  encrypted: boolean;
  ocrProcessed: boolean;
  favorite: boolean;
  rating?: number;
  totalReadingTime?: number;
  lastPagePosition?: number;
  lastReadAt?: string;
  readCount: number;
  tags: string[];
  metadata: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentUploadRequest {
  file: File;
  name?: string;
  tags?: string[];
}

export interface DocumentQueryParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  fileType?: FileType;
  status?: DocumentStatus;
  tags?: string[];
  favorite?: boolean;
  dateFrom?: string;
  dateTo?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
