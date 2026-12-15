import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { timer, throwError, of } from 'rxjs';
import { concatMap, catchError } from 'rxjs/operators';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const startTime = Date.now();

  return next(req).pipe(
    concatMap((event) => {
      if (event instanceof HttpResponse) {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 1000 - elapsed);
        if (remaining > 0) {
          return timer(remaining).pipe(concatMap(() => of(event)));
        }
      }
      return of(event);
    }),
    catchError((err) => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 1000 - elapsed);
      if (remaining > 0) {
        return timer(remaining).pipe(concatMap(() => throwError(() => err)));
      }
      return throwError(() => err);
    })
  );
};