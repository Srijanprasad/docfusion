import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Bookmark, BookmarkFolder } from '../models/reading.model';

@Injectable({ providedIn: 'root' })
export class BookmarkService {
  private readonly apiUrl = `${environment.apiBaseUrl}/bookmarks`;

  constructor(private http: HttpClient) {}

  getBookmarks(documentId?: string): Observable<Bookmark[]> {
    let params = new HttpParams();
    if (documentId) { params = params.set('documentId', documentId); }
    return this.http.get<Bookmark[]>(this.apiUrl, { params });
  }

  getBookmark(id: string): Observable<Bookmark> {
    return this.http.get<Bookmark>(`${this.apiUrl}/${id}`);
  }

  createBookmark(bookmark: Partial<Bookmark>): Observable<Bookmark> {
    return this.http.post<Bookmark>(this.apiUrl, bookmark);
  }

  updateBookmark(id: string, bookmark: Partial<Bookmark>): Observable<Bookmark> {
    return this.http.put<Bookmark>(`${this.apiUrl}/${id}`, bookmark);
  }

  deleteBookmark(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getFolders(): Observable<BookmarkFolder[]> {
    return this.http.get<BookmarkFolder[]>(`${this.apiUrl}/folders`);
  }

  createFolder(folder: Partial<BookmarkFolder>): Observable<BookmarkFolder> {
    return this.http.post<BookmarkFolder>(`${this.apiUrl}/folders`, folder);
  }

  deleteFolder(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/folders/${id}`);
  }
}
