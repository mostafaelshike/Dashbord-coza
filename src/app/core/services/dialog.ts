import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type ConfirmDialogVariant = 'danger' | 'warning' | 'primary';

export interface ConfirmDialogOptions {
  title?: string;
  message?: string;
  itemName?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmDialogVariant;
  icon?: string;
}

export interface ConfirmDialogRequest extends Required<Omit<ConfirmDialogOptions, 'itemName'>> {
  itemName?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ConfirmDialogService {
  private openSubject = new Subject<ConfirmDialogRequest>();
  private pendingResolve?: (value: boolean) => void;

  public open$ = this.openSubject.asObservable();

  open(options?: ConfirmDialogOptions): Promise<boolean> {
    if (this.pendingResolve) {
      this.pendingResolve(false);
      this.pendingResolve = undefined;
    }

    const variant = options?.variant ?? 'danger';
    const defaultIcon =
      variant === 'danger'
        ? 'bi-exclamation-triangle-fill'
        : variant === 'warning'
          ? 'bi-exclamation-circle-fill'
          : 'bi-question-circle-fill';

    return new Promise<boolean>((resolve) => {
      this.pendingResolve = resolve;
      this.openSubject.next({
        title: options?.title ?? 'تأكيد العملية',
        message: options?.message ?? 'هل أنت متأكد من تنفيذ هذه العملية؟',
        itemName: options?.itemName,
        confirmText: options?.confirmText ?? 'تأكيد',
        cancelText: options?.cancelText ?? 'إلغاء',
        variant,
        icon: options?.icon ?? defaultIcon,
      });
    });
  }

  confirm(value: boolean): void {
    this.pendingResolve?.(value);
    this.pendingResolve = undefined;
  }
}
