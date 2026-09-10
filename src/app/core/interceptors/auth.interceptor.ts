import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { catchError, tap } from 'rxjs/operators';
import { AuthService } from '../services/auth';
import { BYPASS_NOTIFICATION, NotificationService } from '../services/notifaction';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const notificationService = inject(NotificationService);

  const isAuthRequest = req.url.includes('/api/users/login') || req.url.includes('/api/users/register');
  const token = authService.getToken();
  const authReq = !isAuthRequest && token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    tap((event) => {
      if (!(event instanceof HttpResponse) || event.status >= 300) return;
      const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
      if (!mutating || isAuthRequest || req.context.get(BYPASS_NOTIFICATION)) return;
      notificationService.show('تمت العملية بنجاح', 'success');
    }),
    catchError((error: HttpErrorResponse) => {
      if ([401, 403].includes(error.status) && !isAuthRequest) {
        authService.logout();
      }
      if (!req.context.get(BYPASS_NOTIFICATION)) {
        notificationService.show(error.error?.message || error.message || 'حدث خطأ غير متوقع', 'error');
      }
      return throwError(() => error);
    })
  );
};
