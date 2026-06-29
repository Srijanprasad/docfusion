import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReadingSession, ReadingHistory, SmartResumeData } from '../models/reading.model';

@Injectable({ providedIn: 'root' })
export class ReadingSessionService {
  private readonly apiUrl = `${environment.apiBaseUrl}/reading`;

  constructor(private http: HttpClient) {}

  getSmartResumeData(documentId: string): Observable<SmartResumeData> {
    return this.http.get<SmartResumeData>(`${this.apiUrl}/resume/${documentId}`);
  }

  startSession(documentId: string, pageStart?: number): Observable<ReadingSession> {
    return this.http.post<ReadingSession>(`${this.apiUrl}/sessions/start`, {
      documentId,
      pageStart
    });
  }

  endSession(sessionId: string, sessionData: Partial<ReadingSession>): Observable<ReadingSession> {
    return this.http.put<ReadingSession>(`${this.apiUrl}/sessions/${sessionId}/end`, sessionData);
  }

  updateSession(sessionId: string, sessionData: Partial<ReadingSession>): Observable<ReadingSession> {
    return this.http.patch<ReadingSession>(`${this.apiUrl}/sessions/${sessionId}`, sessionData);
  }

  getSessionHistory(documentId: string): Observable<ReadingHistory> {
    return this.http.get<ReadingHistory>(`${this.apiUrl}/history/${documentId}`);
  }

  getRecentDocuments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/recent`);
  }

  markAsCompleted(documentId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/history/${documentId}/complete`, {});
  }
}
