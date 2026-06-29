import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/analytics`;

  constructor(private http: HttpClient) {}

  getReadingStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/reading-stats`);
  }

  getReadingHeatmap(year?: number): Observable<any> {
    let params = new HttpParams();
    if (year) { params = params.set('year', year.toString()); }
    return this.http.get(`${this.apiUrl}/heatmap`, { params });
  }

  getDailyStats(days: number = 30): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/daily`, { params: new HttpParams().set('days', days.toString()) });
  }

  getMonthlyStats(months: number = 12): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/monthly`, { params: new HttpParams().set('months', months.toString()) });
  }

  trackEvent(event: { eventType: string; eventData?: any }): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/events`, event);
  }
}
