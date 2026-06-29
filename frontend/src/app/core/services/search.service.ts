import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly apiUrl = `${environment.apiBaseUrl}/search`;

  constructor(private http: HttpClient) {}

  searchAll(query: string): Observable<any> {
    return this.http.get(`${this.apiUrl}`, { params: { query } });
  }

  searchDocuments(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/documents`, { params: { query } });
  }

  searchBookmarks(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/bookmarks`, { params: { query } });
  }

  searchAnnotations(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/annotations`, { params: { query } });
  }

  searchOcrText(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/ocr`, { params: { query } });
  }
}
