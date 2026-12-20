import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { HttpContext, HttpContextToken } from '@angular/common/http';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationOptions {
  title?: string;
  duration?: number;
}

export interface ToastItem {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  duration: number;
  leaving?: boolean;
  createdAt: Date;
  read?: boolean;
}

export const BYPASS_NOTIFICATION = new HttpContextToken<boolean>(() => false);

export function skipNotificationContext(): HttpContext {
  return new HttpContext().set(BYPASS_NOTIFICATION, true);
}

const DEFAULT_TITLES: Record<NotificationType, string> = {
  success: 'تم بنجاح',
  error: 'حدث خطأ',
  warning: 'تنبيه',
  info: 'معلومة',
};

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private nextId = 1;
  private notificationSubject = new Subject<ToastItem | null>();
  public notification$ = this.notificationSubject.asObservable();

  readonly history = signal<ToastItem[]>([]);

  show(
    message: string,
    type: NotificationType = 'success',
    options?: NotificationOptions
  ): void {
    const item: ToastItem = {
      id: this.nextId++,
      title: options?.title ?? DEFAULT_TITLES[type],
      message,
      type,
      duration: options?.duration ?? (type === 'error' ? 4500 : 3500),
      createdAt: new Date(),
      read: false,
    };

    this.history.update((items) => [item, ...items].slice(0, 15));
    this.notificationSubject.next(item);
  }

  success(message: string, title?: string): void {
    this.show(message, 'success', { title });
  }

  error(message: string, title?: string): void {
    this.show(message, 'error', { title });
  }

  warning(message: string, title?: string): void {
    this.show(message, 'warning', { title });
  }

  info(message: string, title?: string): void {
    this.show(message, 'info', { title });
  }

  markAllRead(): void {
    this.history.update((items) => items.map((item) => ({ ...item, read: true })));
  }

  clearHistory(): void {
    this.history.set([]);
  }
}
