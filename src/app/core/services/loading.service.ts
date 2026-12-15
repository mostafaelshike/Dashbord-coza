import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private readonly _activeRequests = new BehaviorSubject<number>(0);
  private readonly _isLoadingVisible = new BehaviorSubject<boolean>(false);
  private loadingStartedAt = 0;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;

  readonly isLoading$: Observable<boolean> = this._isLoadingVisible.pipe(
    distinctUntilChanged()
  );

  show(): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = undefined;
    }

    if (this._activeRequests.value === 0) {
      this.loadingStartedAt = Date.now();
      this._isLoadingVisible.next(true);
    }
    this._activeRequests.next(this._activeRequests.value + 1);
  }

  hide(): void {
    const current = this._activeRequests.value;
    if (current > 0) {
      const nextCount = current - 1;
      this._activeRequests.next(nextCount);

      if (nextCount === 0) {
        const remainingTime = Math.max(0, 1000 - (Date.now() - this.loadingStartedAt));
        this.hideTimer = setTimeout(() => {
          this.hideTimer = undefined;
          this._isLoadingVisible.next(false);
        }, remainingTime);
      }
    }
  }

  get isLoading(): boolean {
    return this._isLoadingVisible.value;
  }
}