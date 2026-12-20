import { Component, HostListener, OnDestroy, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { NotificationService, ToastItem } from './core/services/notifaction';
import { ConfirmDialogRequest, ConfirmDialogService } from './core/services/dialog';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css',
})
export class App implements OnDestroy {
  toasts = signal<ToastItem[]>([]);
  dialogState = signal<ConfirmDialogRequest | null>(null);
  isDialogOpen = false;

  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private readonly subscriptions = new Subscription();

  constructor(
    private notifications: NotificationService,
    private confirmDialog: ConfirmDialogService
  ) {
    this.subscriptions.add(
      this.notifications.notification$.subscribe((toast) => {
        if (!toast) return;
        this.pushToast(toast);
      })
    );

    this.subscriptions.add(
      this.confirmDialog.open$.subscribe((request) => {
        this.isDialogOpen = true;
        this.dialogState.set(request);
        document.body.style.overflow = 'hidden';
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
  }

  private pushToast(toast: ToastItem): void {
    this.toasts.update((list) => [toast, ...list].slice(0, 4));
    this.scheduleDismiss(toast.id, toast.duration);
  }

  private scheduleDismiss(id: number, duration: number): void {
    this.clearToastTimer(id);
    const timer = setTimeout(() => this.dismissToast(id), duration);
    this.timers.set(id, timer);
  }

  private clearToastTimer(id: number): void {
    const existing = this.timers.get(id);
    if (existing) {
      clearTimeout(existing);
      this.timers.delete(id);
    }
  }

  pauseToast(id: number): void {
    this.clearToastTimer(id);
  }

  resumeToast(toast: ToastItem): void {
    if (toast.leaving) return;
    this.scheduleDismiss(toast.id, Math.min(toast.duration, 2200));
  }

  dismissToast(id: number): void {
    this.clearToastTimer(id);
    const current = this.toasts().find((t) => t.id === id);
    if (!current || current.leaving) return;

    this.toasts.update((list) =>
      list.map((item) => (item.id === id ? { ...item, leaving: true } : item))
    );

    setTimeout(() => {
      this.toasts.update((list) => list.filter((item) => item.id !== id));
    }, 220);
  }

  confirmDialogAction(confirmed: boolean): void {
    this.isDialogOpen = false;
    this.dialogState.set(null);
    document.body.style.removeProperty('overflow');
    this.confirmDialog.confirm(confirmed);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.dialogState()) {
      this.confirmDialogAction(false);
    }
  }
}
