import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SidebarToggleService {
  readonly toggle$ = new Subject<void>();
  readonly visible$ = new BehaviorSubject<boolean>(true);
  readonly collapsed$ = new BehaviorSubject<boolean>(false);

  toggle(): void {
    this.toggle$.next();
  }

  setVisible(visible: boolean): void {
    this.visible$.next(visible);
  }

  setCollapsed(collapsed: boolean): void {
    this.collapsed$.next(collapsed);
  }
}
