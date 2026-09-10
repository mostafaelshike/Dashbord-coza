import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private readonly _activeRequests = new BehaviorSubject<number>(0);
  private readonly _isLoadingVisible = new BehaviorSubject<boolean>(false);

  readonly isLoading$: Observable<boolean> = this._isLoadingVisible.pipe(
    distinctUntilChanged()
  );

  show(): void {
    this._activeRequests.next(this._activeRequests.value + 1);
    this._isLoadingVisible.next(true);
  }

  hide(): void {
    const current = this._activeRequests.value;
    if (current > 0) {
      const nextCount = current - 1;
      this._activeRequests.next(nextCount);

      if (nextCount === 0) {
        this._isLoadingVisible.next(false);
      }
    }
  }

  get isLoading(): boolean {
    return this._isLoadingVisible.value;
  }
}