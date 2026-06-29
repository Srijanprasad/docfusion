import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Annotation } from '../models/reading.model';

@Injectable({ providedIn: 'root' })
export class AnnotationService {
  private readonly apiUrl = `${environment.apiBaseUrl}/annotations`;

  constructor(private http: HttpClient) {}

  getAnnotations(documentId: string, pageNumber?: number): Observable<Annotation[]> {
    const params: any = { documentId };
    if (pageNumber !== undefined) params.pageNumber = pageNumber;
    return this.http.get<Annotation[]>(this.apiUrl, { params });
  }

  createAnnotation(annotation: Partial<Annotation>): Observable<Annotation> {
    return this.http.post<Annotation>(this.apiUrl, annotation);
  }

  updateAnnotation(id: string, annotation: Partial<Annotation>): Observable<Annotation> {
    return this.http.put<Annotation>(`${this.apiUrl}/${id}`, annotation);
  }

  deleteAnnotation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
