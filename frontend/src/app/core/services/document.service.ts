import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Document, DocumentQueryParams, PageResponse } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private readonly apiUrl = `${environment.apiBaseUrl}/documents`;

  constructor(private http: HttpClient) {}

  getDocuments(params?: DocumentQueryParams): Observable<PageResponse<Document>> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.page !== undefined) httpParams = httpParams.set('page', params.page.toString());
      if (params.size !== undefined) httpParams = httpParams.set('size', params.size.toString());
      if (params.sort) httpParams = httpParams.set('sort', params.sort);
      if (params.search) httpParams = httpParams.set('search', params.search);
      if (params.fileType) httpParams = httpParams.set('fileType', params.fileType);
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.favorite !== undefined) httpParams = httpParams.set('favorite', params.favorite.toString());
    }
    return this.http.get<PageResponse<Document>>(this.apiUrl, { params: httpParams });
  }

  getDocument(id: string): Observable<Document> {
    return this.http.get<Document>(`${this.apiUrl}/${id}`);
  }

  uploadDocument(file: File, tags?: string[]): Observable<Document> {
    const formData = new FormData();
    formData.append('file', file);
    if (tags) formData.append('tags', tags.join(','));
    return this.http.post<Document>(`${this.apiUrl}/upload`, formData);
  }

  deleteDocument(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  toggleFavorite(id: string): Observable<Document> {
    return this.http.patch<Document>(`${this.apiUrl}/${id}/favorite`, {});
  }

  getRecentDocuments(): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.apiUrl}/recent`);
  }

  getFavoriteDocuments(): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.apiUrl}/favorites`);
  }

  searchDocuments(query: string): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.apiUrl}/search`, {
      params: { query }
    });
  }
}
