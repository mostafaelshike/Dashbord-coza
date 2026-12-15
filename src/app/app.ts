import { Component, signal } from '@angular/core';
import { NotificationService } from './core/services/notifaction';
import { ConfirmDialogService } from './core/services/dialog';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  toast = signal<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  isDialogOpen = false;

  constructor(
    private notifications: NotificationService,
    private confirmDialog: ConfirmDialogService
  ) {
    this.notifications.notification$.subscribe((toast) => {
      this.toast.set(toast);
      if (toast) {
        setTimeout(() => {
          if (this.toast() === toast) this.toast.set(null);
        }, 3200);
      }
    });
    this.confirmDialog.open$.subscribe(() => this.isDialogOpen = true);
  }

  confirmDialogAction(confirmed: boolean): void {
    this.isDialogOpen = false;
    this.confirmDialog.confirm(confirmed);
  }

  dismissToast(): void {
    this.toast.set(null);
  }
}
