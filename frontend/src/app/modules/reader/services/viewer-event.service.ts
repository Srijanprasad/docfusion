import { Injectable, OnDestroy } from '@angular/core';
import { Subject, Observable, filter, map } from 'rxjs';

export type ViewerEventType =
  | 'annotationCreated'
  | 'annotationSelected'
  | 'annotationUpdated'
  | 'annotationDeleted'
  | 'highlightCreated'
  | 'bookmarkJump'
  | 'pageChanged'
  | 'zoomChanged'
  | 'viewModeChanged'
  | 'toolActivated'
  | 'toolDeactivated'
  | 'textSelected'
  | 'drawingCompleted'
  | 'formFieldFocused'
  | 'sidebarTabChanged';

export interface ViewerEvent<T = any> {
  type: ViewerEventType;
  payload: T;
  timestamp: number;
}

@Injectable({ providedIn: 'root' })
export class ViewerEventService implements OnDestroy {
  private eventSubject = new Subject<ViewerEvent>();
  private destroy$ = new Subject<void>();

  emit<T>(type: ViewerEventType, payload: T): void {
    this.eventSubject.next({ type, payload, timestamp: Date.now() });
  }

  on<T = any>(eventType: ViewerEventType): Observable<ViewerEvent<T>> {
    return this.eventSubject.asObservable().pipe(
      filter(e => e.type === eventType),
      map(e => e as ViewerEvent<T>)
    );
  }

  onDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.eventSubject.complete();
  }

  ngOnDestroy(): void {
    this.onDestroy();
  }
}
