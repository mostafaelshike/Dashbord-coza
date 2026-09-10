import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { AuthService } from '../services/auth';
import { NotificationService } from '../services/notifaction';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  let notificationService: { show: jasmine.Spy };
  let authService: { getToken: jasmine.Spy; logout: jasmine.Spy };

  beforeEach(() => {
    notificationService = { show: jasmine.createSpy('show') };
    authService = {
      getToken: jasmine.createSpy('getToken').and.returnValue('token'),
      logout: jasmine.createSpy('logout')
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: NotificationService, useValue: notificationService },
        { provide: AuthService, useValue: authService }
      ]
    });
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should notify on successful mutating requests', () => {
    const req = new HttpRequest('POST', '/api/test', { name: 'test' });
    const next = jasmine.createSpy('next').and.returnValue(of(new HttpResponse({ status: 200 })));

    interceptor(req, next).subscribe();

    expect(notificationService.show).toHaveBeenCalledWith('تمت العملية بنجاح', 'success');
  });

  it('should notify on failed requests', () => {
    const req = new HttpRequest('POST', '/api/test', { name: 'test' });
    const next = jasmine.createSpy('next').and.returnValue(throwError(() => new HttpErrorResponse({
      error: { message: 'فشل الطلب' },
      status: 500,
      statusText: 'Server Error'
    })));

    interceptor(req, next).subscribe({
      error: () => undefined
    });

    expect(notificationService.show).toHaveBeenCalledWith('فشل الطلب', 'error');
  });
});
