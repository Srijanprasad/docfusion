import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ViewerService {
  private readonly apiUrl = `${environment.apiBaseUrl}/viewer`;

  constructor(private http: HttpClient) {}

  openDocument(filePath: string, password?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/open`, { filePath, password });
  }

  closeDocument(filePath: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/close`, { filePath });
  }

  saveDocument(filePath: string, outputPath?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/save`, { filePath, outputPath });
  }

  renderPage(filePath: string, pageNumber: number, scale: number = 1): Observable<Blob> {
    const params = new HttpParams()
      .set('filePath', filePath)
      .set('pageNumber', pageNumber.toString())
      .set('scale', scale.toString());
    return this.http.get(`${this.apiUrl}/page/render`, {
      params, responseType: 'blob'
    });
  }

  getThumbnail(filePath: string, pageNumber: number): Observable<Blob> {
    const params = new HttpParams()
      .set('filePath', filePath)
      .set('pageNumber', pageNumber.toString());
    return this.http.get(`${this.apiUrl}/page/thumbnail`, {
      params, responseType: 'blob'
    });
  }

  getPageDimensions(filePath: string, pageNumber: number): Observable<{ width: number; height: number }> {
    const params = new HttpParams()
      .set('filePath', filePath)
      .set('pageNumber', pageNumber.toString());
    return this.http.get<{ width: number; height: number }>(`${this.apiUrl}/page/dimensions`, { params });
  }

  extractPages(filePath: string, pageNumbers: number[], outputPath: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/pages/extract`, { filePath, pageNumbers, outputPath });
  }

  deletePages(filePath: string, pageNumbers: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/pages/delete`, { filePath, pageNumbers });
  }

  rotatePage(filePath: string, pageNumber: number, rotation: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pages/rotate`, { filePath, pageNumber, rotation });
  }

  rotateAllPages(filePath: string, rotation: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pages/rotate-all`, { filePath, rotation });
  }

  insertBlankPage(filePath: string, afterPage: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pages/insert-blank`, { filePath, afterPage });
  }

  duplicatePage(filePath: string, pageNumber: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pages/duplicate`, { filePath, pageNumber });
  }

  movePage(filePath: string, fromPage: number, toPage: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pages/move`, { filePath, fromPage, toPage });
  }

  mergeDocuments(filePaths: string[], outputPath: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/merge`, { filePaths, outputPath });
  }

  splitDocument(filePath: string, outputDir: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/split`, { filePath, outputDir });
  }

  getAnnotations(documentId: string, pageNumber?: number): Observable<any[]> {
    let params = new HttpParams().set('documentId', documentId);
    if (pageNumber !== undefined) params = params.set('pageNumber', pageNumber.toString());
    return this.http.get<any[]>(`${this.apiUrl}/annotations`, { params });
  }

  createAnnotation(annotation: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/annotations`, annotation);
  }

  updateAnnotation(id: string, annotation: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/annotations/${id}`, annotation);
  }

  deleteAnnotation(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/annotations/${id}`);
  }

  getHighlights(documentId: string, pageNumber?: number): Observable<any[]> {
    let params = new HttpParams().set('documentId', documentId);
    if (pageNumber !== undefined) params = params.set('pageNumber', pageNumber.toString());
    return this.http.get<any[]>(`${this.apiUrl}/highlights`, { params });
  }

  createHighlight(highlight: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/highlights`, highlight);
  }

  updateHighlight(id: string, highlight: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/highlights/${id}`, highlight);
  }

  deleteHighlight(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/highlights/${id}`);
  }

  getBookmarks(documentId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/bookmarks`, {
      params: new HttpParams().set('documentId', documentId)
    });
  }

  createBookmark(bookmark: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/bookmarks`, bookmark);
  }

  updateBookmark(id: string, bookmark: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/bookmarks/${id}`, bookmark);
  }

  deleteBookmark(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/bookmarks/${id}`);
  }

  getComments(documentId: string, pageNumber?: number): Observable<any[]> {
    let params = new HttpParams().set('documentId', documentId);
    if (pageNumber !== undefined) params = params.set('pageNumber', pageNumber.toString());
    return this.http.get<any[]>(`${this.apiUrl}/comments`, { params });
  }

  createComment(comment: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/comments`, comment);
  }

  updateComment(id: string, comment: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/comments/${id}`, comment);
  }

  deleteComment(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/comments/${id}`);
  }

  search(query: string, documentId: string, caseSensitive?: boolean, wholeWord?: boolean, regex?: boolean): Observable<any> {
    let params = new HttpParams()
      .set('query', query)
      .set('documentId', documentId);
    if (caseSensitive) params = params.set('caseSensitive', 'true');
    if (wholeWord) params = params.set('wholeWord', 'true');
    if (regex) params = params.set('regex', 'true');
    return this.http.get(`${this.apiUrl}/search`, { params });
  }

  getDocumentInfo(filePath: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/info`, {
      params: new HttpParams().set('filePath', filePath)
    });
  }

  getMetadata(filePath: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/metadata`, {
      params: new HttpParams().set('filePath', filePath)
    });
  }

  updateMetadata(filePath: string, metadata: Record<string, string>): Observable<any> {
    return this.http.put(`${this.apiUrl}/metadata`, { filePath, metadata });
  }

  navigate(documentId: string, pageNumber: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/navigate`, { documentId, pageNumber });
  }

  goBack(documentId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/navigate/back`, { documentId });
  }

  goForward(documentId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/navigate/forward`, { documentId });
  }

  undo(documentId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/undo`, { documentId });
  }

  redo(documentId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/redo`, { documentId });
  }

  getStatistics(documentId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistics/${documentId}`);
  }

  getAllStatistics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistics`);
  }

  getPrinters(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/print/printers`);
  }

  print(config: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/print`, config);
  }

  getSignatures(userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/signatures`, {
      params: new HttpParams().set('userId', userId)
    });
  }

  saveSignature(userId: string, name: string, type: string, imageData: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/signatures`, { userId, name, type, imageData });
  }

  deleteSignature(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/signatures/${id}`);
  }
}
