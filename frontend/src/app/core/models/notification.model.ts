export type NotificationType = 'SUCCESS' | 'ERROR' | 'WARNING' | 'INFO';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  action?: { label: string; callback: () => void };
}

export interface ToastConfig {
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
}
