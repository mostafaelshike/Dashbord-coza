import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { HttpContext, HttpContextToken } from '@angular/common/http';

export const BYPASS_NOTIFICATION = new HttpContextToken<boolean>(() => false);

export function skipNotificationContext(): HttpContext {
  return new HttpContext().set(BYPASS_NOTIFICATION, true);
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationSubject = new Subject<{ message: string; type: 'success' | 'error' | 'warning' } | null>();
  public notification$ = this.notificationSubject.asObservable();

  show(message: string, type: 'success' | 'error' | 'warning' = 'success') {
    this.notificationSubject.next({ message, type });
  }
}