import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfirmDialogService {
  private openSubject = new Subject<void>();
  private pendingResolve?: (value: boolean) => void;

  public open$ = this.openSubject.asObservable();

  open(): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      this.pendingResolve = resolve;
      this.openSubject.next();
    });
  }

  confirm(value: boolean): void {
    this.pendingResolve?.(value);
    this.pendingResolve = undefined;
  }
}