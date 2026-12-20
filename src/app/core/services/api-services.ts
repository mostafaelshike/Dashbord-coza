import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environement/environement';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.baseUrl.replace(/\/$/, '');
  private requestSequence = 0;

  constructor(private http: HttpClient) {}

  private url(path: string): string {
    const normalized = path.replace(/^\/+/, '');
    return `${this.baseUrl}/${normalized}`;
  }

  get<T>(path: string, params?: HttpParams): Observable<T> {
    const cacheBustedParams = (params ?? new HttpParams()).set(
      '_cache',
      `${Date.now()}-${++this.requestSequence}`
    );
    return this.http.get<T>(this.url(path), { params: cacheBustedParams });
  }

  post<T>(path: string, body: unknown = {}, context?: HttpContext): Observable<T> {
    return this.http.post<T>(this.url(path), body, { context });
  }

  put<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.put<T>(this.url(path), body);
  }

  patch<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.patch<T>(this.url(path), body);
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.url(path));
  }
}
