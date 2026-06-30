import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ViewerHttpService } from './viewer-http.service';

export interface PageDimensions { width: number; height: number; }

export interface SearchOptions { caseSensitive?: boolean; wholeWord?: boolean; regex?: boolean; }

export interface DocumentInfoDto {
  id: string;
  name: string;
  filePath: string;
  fileSize: number;
  pageCount: number;
  author?: string;
  subject?: string;
  keywords?: string;
  encrypted: boolean;
  formFields?: any[];
}

export interface AnnotationDto {
  id: string;
  documentId: string;
  pageNumber: number;
  annotationType: string;
  xPosition?: number;
  yPosition?: number;
  width?: number;
  height?: number;
  rotation?: number;
  color?: string;
  opacity?: number;
  lineWidth?: number;
  fontSize?: number;
  fontFamily?: string;
  content?: string;
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HighlightDto {
  id: string;
  documentId: string;
  pageNumber: number;
  color: string;
  opacity: number;
  quads: { x: number; y: number; width: number; height: number }[];
  content: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkDto {
  id: string;
  documentId: string;
  pageNumber: number;
  title: string;
  color?: string;
  favorite: boolean;
  folderId?: string;
  sortOrder: number;
  createdAt: string;
}

export interface CommentDto {
  id: string;
  documentId: string;
  pageNumber: number;
  annotationId?: string;
  author: string;
  content: string;
  resolved: boolean;
  replyCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DrawingDto {
  id: string;
  documentId: string;
  pageNumber: number;
  tool: string;
  path: { x: number; y: number }[];
  color: string;
  opacity: number;
  lineWidth: number;
  fillColor?: string;
  createdAt: string;
}

export interface SearchResultDto {
  totalResults: number;
  results: { pageNumber: number; matchIndex: number; context: string; startIndex: number; endIndex: number; bounds: { x: number; y: number; width: number; height: number }[] }[];
}

export interface SearchHistoryDto {
  query: string;
  timestamp: string;
  resultCount: number;
}

export interface SignatureDto {
  id: string;
  userId: string;
  label: string;
  type: 'drawn' | 'typed' | 'uploaded';
  imageData?: string;
  text?: string;
  svgData?: string;
  createdAt: string;
}

export interface FormFieldDto {
  id: string;
  documentId: string;
  pageNumber: number;
  type: string;
  name: string;
  value: string;
  defaultValue: string;
  x: number;
  y: number;
  width: number;
  height: number;
  required: boolean;
  readOnly: boolean;
}

export interface PrintConfigDto {
  printer: string;
  copies: number;
  collate: boolean;
  color: boolean;
  duplex: boolean;
  pages?: string;
  paperSize?: string;
  orientation?: string;
}

export interface ViewerStateDto {
  documentId: string;
  userId: string;
  currentPage: number;
  zoom: number;
  rotation: number;
  viewMode: string;
  readingMode: string;
  sidebarOpen: boolean;
  sidebarTab: string;
  sidebarWidth: number;
  scrollPosition: { x: number; y: number };
}

export interface SmartResumeData {
  documentId: string;
  lastPage: number;
  lastReadAt: string;
  zoom: number;
  theme: string;
  sidebarOpen: boolean;
  sidebarTab: string;
  scrollPosition: { x: number; y: number };
  windowSize: { width: number; height: number };
  readingMode: string;
}

export interface ReadingSession {
  id: string;
  documentId: string;
  startedAt: string;
  pageStart: number;
}

export interface ReadingStatistics {
  documentId: string;
  totalSessions: number;
  totalTimeSeconds: number;
  totalPagesRead: number;
}

@Injectable({ providedIn: 'root' })
export class ViewerService {

  constructor(private http: ViewerHttpService) {}

  openDocument(filePath: string, password?: string): Observable<any> {
    return this.http.post('/open', { filePath, password });
  }

  closeDocument(filePath: string): Observable<any> {
    return this.http.post('/close', { filePath });
  }

  saveDocument(filePath: string, outputPath?: string): Observable<any> {
    return this.http.post('/save', { filePath, outputPath });
  }

  saveAsDocument(filePath: string, outputPath: string): Observable<any> {
    return this.http.post('/save-as', { filePath, outputPath });
  }

  getDocumentInfo(filePath: string): Observable<DocumentInfoDto> {
    return this.http.get<DocumentInfoDto>('/info', this.http.toParams({ filePath }));
  }

  getDocumentMetadata(filePath: string): Observable<Record<string, string>> {
    return this.http.get<Record<string, string>>('/metadata', this.http.toParams({ filePath }));
  }

  updateDocumentMetadata(filePath: string, metadata: Record<string, string>): Observable<any> {
    return this.http.put('/metadata', { filePath, metadata });
  }

  renderPage(filePath: string, pageNumber: number, scale?: number, quality?: string): Observable<Blob> {
    return this.http.get<Blob>('/page/render',
      this.http.toParams({ filePath, pageNumber, scale, quality }), 'blob');
  }

  renderPageAsBase64(filePath: string, pageNumber: number, scale?: number): Observable<string> {
    return this.renderPage(filePath, pageNumber, scale).pipe(
      switchMap(blob => this.http.blobToBase64(blob))
    );
  }

  renderThumbnail(filePath: string, pageNumber: number): Observable<Blob> {
    return this.http.get<Blob>('/page/thumbnail',
      this.http.toParams({ filePath, pageNumber }), 'blob');
  }

  getPageDimensions(filePath: string, pageNumber: number): Observable<PageDimensions> {
    return this.http.get<PageDimensions>('/page/dimensions',
      this.http.toParams({ filePath, pageNumber }));
  }

  renderAllThumbnails(filePath: string, pageCount: number): Observable<string[]> {
    const requests: Observable<string>[] = [];
    for (let i = 1; i <= pageCount; i++) {
      requests.push(
        this.renderThumbnail(filePath, i).pipe(
          switchMap(blob => this.http.blobToBase64(blob))
        )
      );
    }
    return new Observable<string[]>(subscriber => {
      const results: string[] = [];
      let completed = 0;
      requests.forEach((obs, idx) => {
        obs.subscribe({
          next: data => { results[idx] = data; },
          error: () => { results[idx] = ''; },
          complete: () => {
            completed++;
            if (completed === requests.length) {
              subscriber.next(results);
              subscriber.complete();
            }
          }
        });
      });
    });
  }

  navigate(documentId: string, pageNumber: number): Observable<any> {
    return this.http.post('/navigate', { documentId, pageNumber });
  }

  navigateBack(documentId: string): Observable<any> {
    return this.http.post('/navigate/back', { documentId });
  }

  navigateForward(documentId: string): Observable<any> {
    return this.http.post('/navigate/forward', { documentId });
  }

  getNavigationHistory(documentId: string): Observable<any[]> {
    return this.http.get<any[]>('/navigate/history', this.http.toParams({ documentId }));
  }

  getAnnotations(documentId: string, pageNumber?: number): Observable<AnnotationDto[]> {
    return this.http.get<AnnotationDto[]>('/annotations',
      this.http.toParams({ documentId, pageNumber }));
  }

  createAnnotation(annotation: Partial<AnnotationDto>): Observable<AnnotationDto> {
    return this.http.post<AnnotationDto>('/annotations', annotation);
  }

  updateAnnotation(id: string, annotation: Partial<AnnotationDto>): Observable<AnnotationDto> {
    return this.http.put<AnnotationDto>(`/annotations/${id}`, annotation);
  }

  deleteAnnotation(id: string): Observable<void> {
    return this.http.delete<void>(`/annotations/${id}`);
  }

  duplicateAnnotation(id: string): Observable<AnnotationDto> {
    return this.http.post<AnnotationDto>(`/annotations/${id}/duplicate`);
  }

  lockAnnotation(id: string): Observable<AnnotationDto> {
    return this.http.post<AnnotationDto>(`/annotations/${id}/lock`);
  }

  unlockAnnotation(id: string): Observable<AnnotationDto> {
    return this.http.post<AnnotationDto>(`/annotations/${id}/unlock`);
  }

  getAnnotationsByStatus(documentId: string, status: string): Observable<AnnotationDto[]> {
    return this.http.get<AnnotationDto[]>('/annotations/by-status',
      this.http.toParams({ documentId, status }));
  }

  getHighlights(documentId: string, pageNumber?: number): Observable<HighlightDto[]> {
    return this.http.get<HighlightDto[]>('/highlights',
      this.http.toParams({ documentId, pageNumber }));
  }

  createHighlight(highlight: Partial<HighlightDto>): Observable<HighlightDto> {
    return this.http.post<HighlightDto>('/highlights', highlight);
  }

  updateHighlight(id: string, highlight: Partial<HighlightDto>): Observable<HighlightDto> {
    return this.http.put<HighlightDto>(`/highlights/${id}`, highlight);
  }

  deleteHighlight(id: string): Observable<void> {
    return this.http.delete<void>(`/highlights/${id}`);
  }

  mergeHighlights(documentId: string, ids: string[]): Observable<HighlightDto> {
    return this.http.post<HighlightDto>('/highlights/merge', { documentId, ids });
  }

  splitHighlight(id: string, position: number): Observable<HighlightDto[]> {
    return this.http.post<HighlightDto[]>(`/highlights/${id}/split`, { position });
  }

  getHighlightCountByColor(documentId: string, color: string): Observable<number> {
    return this.http.get<number>('/highlights/count-by-color',
      this.http.toParams({ documentId, color }));
  }

  getBookmarks(documentId: string): Observable<BookmarkDto[]> {
    return this.http.get<BookmarkDto[]>('/bookmarks',
      this.http.toParams({ documentId }));
  }

  createBookmark(bookmark: Partial<BookmarkDto>): Observable<BookmarkDto> {
    return this.http.post<BookmarkDto>('/bookmarks', bookmark);
  }

  updateBookmark(id: string, bookmark: Partial<BookmarkDto>): Observable<BookmarkDto> {
    return this.http.put<BookmarkDto>(`/bookmarks/${id}`, bookmark);
  }

  deleteBookmark(id: string): Observable<void> {
    return this.http.delete<void>(`/bookmarks/${id}`);
  }

  createFolder(folder: Partial<BookmarkDto>): Observable<BookmarkDto> {
    return this.http.post<BookmarkDto>('/bookmarks/folders', folder);
  }

  toggleFavoriteBookmark(id: string): Observable<BookmarkDto> {
    return this.http.post<BookmarkDto>(`/bookmarks/${id}/favorite`);
  }

  searchBookmarks(documentId: string, query: string): Observable<BookmarkDto[]> {
    return this.http.get<BookmarkDto[]>('/bookmarks/search',
      this.http.toParams({ documentId, query }));
  }

  reorderBookmarks(documentId: string, ids: string[]): Observable<void> {
    return this.http.post<void>('/bookmarks/reorder', { documentId, ids });
  }

  getComments(documentId: string, pageNumber?: number): Observable<CommentDto[]> {
    return this.http.get<CommentDto[]>('/comments',
      this.http.toParams({ documentId, pageNumber }));
  }

  createComment(comment: Partial<CommentDto>): Observable<CommentDto> {
    return this.http.post<CommentDto>('/comments', comment);
  }

  updateComment(id: string, comment: Partial<CommentDto>): Observable<CommentDto> {
    return this.http.put<CommentDto>(`/comments/${id}`, comment);
  }

  deleteComment(id: string): Observable<void> {
    return this.http.delete<void>(`/comments/${id}`);
  }

  resolveComment(id: string): Observable<CommentDto> {
    return this.http.post<CommentDto>(`/comments/${id}/resolve`);
  }

  reopenComment(id: string): Observable<CommentDto> {
    return this.http.post<CommentDto>(`/comments/${id}/reopen`);
  }

  addReply(parentId: string, reply: Partial<CommentDto>): Observable<CommentDto> {
    return this.http.post<CommentDto>(`/comments/${parentId}/replies`, reply);
  }

  getCommentCountsByPage(documentId: string): Observable<Record<number, number>> {
    return this.http.get<Record<number, number>>('/comments/counts-by-page',
      this.http.toParams({ documentId }));
  }

  getDrawings(documentId: string, pageNumber?: number): Observable<DrawingDto[]> {
    return this.http.get<DrawingDto[]>('/drawings',
      this.http.toParams({ documentId, pageNumber }));
  }

  createDrawing(drawing: Partial<DrawingDto>): Observable<DrawingDto> {
    return this.http.post<DrawingDto>('/drawings', drawing);
  }

  updateDrawing(id: string, drawing: Partial<DrawingDto>): Observable<DrawingDto> {
    return this.http.put<DrawingDto>(`/drawings/${id}`, drawing);
  }

  deleteDrawing(id: string): Observable<void> {
    return this.http.delete<void>(`/drawings/${id}`);
  }

  clearPageDrawings(documentId: string, pageNumber: number): Observable<void> {
    return this.http.post<void>('/drawings/clear-page', { documentId, pageNumber });
  }

  getLayers(documentId: string): Observable<string[]> {
    return this.http.get<string[]>('/layers', this.http.toParams({ documentId }));
  }

  mergeLayer(documentId: string, sourceLayer: string, targetLayer: string): Observable<void> {
    return this.http.post<void>('/layers/merge', { documentId, sourceLayer, targetLayer });
  }

  search(query: string, documentId: string, options?: SearchOptions): Observable<SearchResultDto> {
    const params = this.http.toParams({ query, documentId, ...options });
    return this.http.get<SearchResultDto>('/search', params);
  }

  getSearchHistory(documentId: string): Observable<SearchHistoryDto[]> {
    return this.http.get<SearchHistoryDto[]>('/search/history',
      this.http.toParams({ documentId }));
  }

  getSearchSuggestions(documentId: string, query: string): Observable<string[]> {
    return this.http.get<string[]>('/search/suggestions',
      this.http.toParams({ documentId, query }));
  }

  getSignatures(userId: string): Observable<SignatureDto[]> {
    return this.http.get<SignatureDto[]>('/signatures',
      this.http.toParams({ userId }));
  }

  saveSignature(signature: Partial<SignatureDto>): Observable<SignatureDto> {
    return this.http.post<SignatureDto>('/signatures', signature);
  }

  deleteSignature(id: string): Observable<void> {
    return this.http.delete<void>(`/signatures/${id}`);
  }

  drawSignature(userId: string, label: string, svgData: string): Observable<SignatureDto> {
    return this.http.post<SignatureDto>('/signatures/draw', { userId, label, type: 'drawn', svgData });
  }

  typeSignature(userId: string, label: string, text: string): Observable<SignatureDto> {
    return this.http.post<SignatureDto>('/signatures/type', { userId, label, type: 'typed', text });
  }

  uploadSignature(userId: string, label: string, file: File): Observable<SignatureDto> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId);
    formData.append('label', label);
    formData.append('type', 'uploaded');
    return this.http.upload<SignatureDto>('/signatures/upload', formData);
  }

  reuseSignature(signatureId: string, documentId: string, pageNumber: number, x: number, y: number): Observable<SignatureDto> {
    return this.http.post<SignatureDto>('/signatures/reuse', { signatureId, documentId, pageNumber, x, y });
  }

  getFormFields(documentId: string): Observable<FormFieldDto[]> {
    return this.http.get<FormFieldDto[]>('/forms/fields',
      this.http.toParams({ documentId }));
  }

  saveFormData(documentId: string, fields: FormFieldDto[]): Observable<void> {
    return this.http.post<void>('/forms/save', { documentId, fields });
  }

  resetForm(documentId: string): Observable<void> {
    return this.http.post<void>('/forms/reset', { documentId });
  }

  flattenForm(documentId: string): Observable<void> {
    return this.http.post<void>('/forms/flatten', { documentId });
  }

  getPrinters(): Observable<string[]> {
    return this.http.get<string[]>('/print/printers');
  }

  print(config: PrintConfigDto): Observable<Blob> {
    return this.http.post<Blob>('/print', config, 'blob');
  }

  getPrintPreview(filePath: string, pageNumber: number): Observable<Blob> {
    return this.http.get<Blob>('/print/preview',
      this.http.toParams({ filePath, pageNumber }), 'blob');
  }

  extractPages(filePath: string, pageNumbers: number[], outputPath: string): Observable<any> {
    return this.http.post('/pages/extract', { filePath, pageNumbers, outputPath });
  }

  deletePages(filePath: string, pageNumbers: number[]): Observable<any> {
    return this.http.post('/pages/delete', { filePath, pageNumbers });
  }

  rotatePage(filePath: string, pageNumber: number, rotation: number): Observable<any> {
    return this.http.post('/pages/rotate', { filePath, pageNumber, rotation });
  }

  rotateAllPages(filePath: string, rotation: number): Observable<any> {
    return this.http.post('/pages/rotate-all', { filePath, rotation });
  }

  insertBlankPage(filePath: string, afterPage: number, pageSize?: string): Observable<any> {
    return this.http.post('/pages/insert-blank', { filePath, afterPage, pageSize });
  }

  insertImagePage(filePath: string, afterPage: number, imagePath: string): Observable<any> {
    return this.http.post('/pages/insert-image', { filePath, afterPage, imagePath });
  }

  duplicatePage(filePath: string, pageNumber: number): Observable<any> {
    return this.http.post('/pages/duplicate', { filePath, pageNumber });
  }

  movePage(filePath: string, fromPage: number, toPage: number): Observable<any> {
    return this.http.post('/pages/move', { filePath, fromPage, toPage });
  }

  mergeDocuments(filePaths: string[], outputPath: string): Observable<any> {
    return this.http.post('/merge', { filePaths, outputPath });
  }

  splitDocument(filePath: string, outputDir: string): Observable<any> {
    return this.http.post('/split', { filePath, outputDir });
  }

  saveViewerState(state: ViewerStateDto): Observable<void> {
    return this.http.post<void>('/state/save', state);
  }

  loadViewerState(documentId: string, userId: string): Observable<ViewerStateDto> {
    return this.http.get<ViewerStateDto>('/state/load',
      this.http.toParams({ documentId, userId }));
  }

  getSmartResumeData(documentId: string): Observable<SmartResumeData> {
    return this.http.get<SmartResumeData>('/smart-resume',
      this.http.toParams({ documentId }));
  }

  saveSmartResumeData(data: SmartResumeData): Observable<void> {
    return this.http.post<void>('/smart-resume', data);
  }

  startReadingSession(documentId: string, pageStart: number): Observable<ReadingSession> {
    return this.http.post<ReadingSession>('/sessions/start', { documentId, pageStart });
  }

  endReadingSession(sessionId: string): Observable<void> {
    return this.http.post<void>(`/sessions/${sessionId}/end`);
  }

  getStatistics(documentId: string): Observable<ReadingStatistics> {
    return this.http.get<ReadingStatistics>('/statistics',
      this.http.toParams({ documentId }));
  }
}
