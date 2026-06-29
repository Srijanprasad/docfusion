import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ConverterService {
  private readonly apiUrl = `${environment.apiBaseUrl}/converter`;

  constructor(private http: HttpClient) {}

  convertDocument(documentId: string, targetFormat: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/convert`, { documentId, targetFormat });
  }

  getConversionHistory(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/history`);
  }

  getSupportedConversions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/supported`);
  }

  batchConvert(conversions: { documentId: string; targetFormat: string }[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/batch`, { conversions });
  }
}
