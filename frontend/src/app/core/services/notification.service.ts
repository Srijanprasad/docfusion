import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { AppNotification, NotificationType, ToastConfig } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<AppNotification[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  private activeToastsSubject = new BehaviorSubject<AppNotification[]>([]);
  activeToasts$ = this.activeToastsSubject.asObservable();

  show(config: ToastConfig): void {
    const notification: AppNotification = {
      id: uuidv4(),
      type: config.type,
      title: config.title,
      message: config.message || '',
      duration: config.duration || 5000
    };
    const current = this.activeToastsSubject.value;
    this.activeToastsSubject.next([...current, notification]);

    if (notification.duration && notification.duration > 0) {
      setTimeout(() => this.dismiss(notification.id), notification.duration);
    }
  }

  showSuccess(title: string, message?: string): void {
    this.show({ type: 'SUCCESS', title, message });
  }

  showError(title: string, message?: string): void {
    this.show({ type: 'ERROR', title, message, duration: 8000 });
  }

  showWarning(title: string, message?: string): void {
    this.show({ type: 'WARNING', title, message, duration: 6000 });
  }

  showInfo(title: string, message?: string): void {
    this.show({ type: 'INFO', title, message });
  }

  dismiss(id: string): void {
    const current = this.activeToastsSubject.value;
    this.activeToastsSubject.next(current.filter(n => n.id !== id));
  }

  addPersistent(notification: AppNotification): void {
    const current = this.notificationsSubject.value;
    this.notificationsSubject.next([...current, notification]);
  }

  removePersistent(id: string): void {
    const current = this.notificationsSubject.value;
    this.notificationsSubject.next(current.filter(n => n.id !== id));
  }

  clearAll(): void {
    this.activeToastsSubject.next([]);
  }
}
