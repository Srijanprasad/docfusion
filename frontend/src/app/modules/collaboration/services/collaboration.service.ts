import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CollaborationService {
  private readonly apiUrl = `${environment.apiBaseUrl}/collaboration`;

  constructor(private http: HttpClient) {}

  // Sessions
  createSession(documentId: string, title?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/sessions`, { documentId, title });
  }

  getSession(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/sessions/${id}`);
  }

  getSessions(documentId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/sessions`, {
      params: new HttpParams().set('documentId', documentId)
    });
  }

  updateSession(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/sessions/${id}`, data);
  }

  endSession(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/sessions/${id}/end`, {});
  }

  pauseSession(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/sessions/${id}/pause`, {});
  }

  resumeSession(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/sessions/${id}/resume`, {});
  }

  deleteSession(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/sessions/${id}`);
  }

  // Shares
  shareDocument(documentId: string, sharedWith: string, permission: string, message?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/shares`, { documentId, sharedWith, permission, message });
  }

  getReceivedShares(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/shares/received`);
  }

  getSentShares(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/shares/sent`);
  }

  getDocumentShares(documentId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/shares/document/${documentId}`);
  }

  acceptShare(id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/shares/${id}/accept`, {});
  }

  declineShare(id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/shares/${id}/decline`, {});
  }

  revokeShare(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/shares/${id}/revoke`, {});
  }

  // Presence
  getPresence(documentId: string): Observable<{ users: any[]; count: number }> {
    return this.http.get<{ users: any[]; count: number }>(`${this.apiUrl}/presence/${documentId}`);
  }

  // Activities
  getActivities(documentId: string, limit: number = 50): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/activities/${documentId}`, {
      params: new HttpParams().set('limit', limit.toString())
    });
  }

  // Annotation Locks
  getAnnotationLocks(documentId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/locks/${documentId}`);
  }

  // Access
  checkAccess(documentId: string): Observable<{ canView: boolean; canAnnotate: boolean; canEdit: boolean }> {
    return this.http.get<{ canView: boolean; canAnnotate: boolean; canEdit: boolean }>(
      `${this.apiUrl}/access/${documentId}`
    );
  }
}
