import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api-services';
import { AuthUser, LoginResponse } from '../models/auth';
import { skipNotificationContext } from './notifaction';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly tokenKey = 'token';
  private readonly userKey = 'user';

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  login(identifier: string, password: string): Observable<LoginResponse> {
    const payload = identifier.includes('@')
      ? { email: identifier, password, adminOnly: true }
      : { phone: identifier, password, adminOnly: true };

    return this.api.post<LoginResponse>('api/users/login', payload, skipNotificationContext()).pipe(
      tap((response) => {
        localStorage.setItem(this.tokenKey, response.token);
        localStorage.setItem(this.userKey, JSON.stringify(response.user));
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getCurrentUser(): AuthUser | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.router.navigate(['/']);
  }
}
