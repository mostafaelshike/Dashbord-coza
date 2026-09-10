import { Component, signal } from '@angular/core';
import { NotificationService } from './core/services/notifaction';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  toast = signal<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  constructor(private notifications: NotificationService) {
    this.notifications.notification$.subscribe((toast) => {
      this.toast.set(toast);
      if (toast) {
        setTimeout(() => {
          if (this.toast() === toast) this.toast.set(null);
        }, 3200);
      }
    });
  }
}
