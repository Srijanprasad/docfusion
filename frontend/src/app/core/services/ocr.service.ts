import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OcrService {
  private readonly apiUrl = `${environment.apiBaseUrl}/ocr`;

  constructor(private http: HttpClient) {}

  processDocument(documentId: string, language?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/process`, { documentId, language });
  }

  getOcrStatus(documentId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/status/${documentId}`);
  }

  getOcrHistory(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/history`);
  }

  getSupportedLanguages(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/languages`);
  }
}
