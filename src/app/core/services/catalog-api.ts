import { Injectable } from '@angular/core';
import { ApiService } from './api-services';
import { EMPTY, Observable, expand, map, reduce } from 'rxjs';

function responseItems<T>(response: any): T[] {
  if (Array.isArray(response)) return response;
  return response?.data ?? response?.products ?? response?.orders ?? response?.categories ?? response?.brands ?? [];
}

export function fetchAllPages<T>(loadPage: (page: number, limit: number) => Observable<unknown>): Observable<T[]> {
  const pageSize = 100;
  return loadPage(1, pageSize).pipe(
    expand((response: any) => {
      const items = responseItems<T>(response);
      const page = response?.page ?? 1;
      const hasMore = response?.hasMore ?? (response?.pages ? page < response.pages : items.length === pageSize);
      return hasMore ? loadPage(page + 1, pageSize) : EMPTY;
    }),
    map((response) => responseItems<T>(response)),
    reduce((all, items) => all.concat(items), [] as T[])
  );
}

@Injectable({ providedIn: 'root' })
export class CategoryApi {
  constructor(private api: ApiService) {}
  list(search?: string, page?: number, limit?: number) {
    const params = new URLSearchParams();
    if (search?.trim()) params.set('search', search.trim());
    if (page !== undefined) params.set('page', String(page));
    if (limit !== undefined) params.set('limit', String(limit));
    const query = params.toString();
    return this.api.get<any>(`api/categories${query ? `?${query}` : ''}`);
  }
  listAll() { return fetchAllPages<any>((page, limit) => this.list(undefined, page, limit)); }
  create(body: FormData) { return this.api.post<any>('api/categories', body); }
  update(id: string, body: FormData) { return this.api.put<any>(`api/categories/${id}`, body); }
  delete(id: string) { return this.api.delete<{ message: string }>(`api/categories/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class BrandApi {
  constructor(private api: ApiService) {}
  list(search?: string, page?: number, limit?: number) {
    const params = new URLSearchParams();
    if (search?.trim()) params.set('search', search.trim());
    if (page !== undefined) params.set('page', String(page));
    if (limit !== undefined) params.set('limit', String(limit));
    const query = params.toString();
    return this.api.get<any>(`api/brands${query ? `?${query}` : ''}`);
  }
  listAll() { return fetchAllPages<any>((page, limit) => this.list(undefined, page, limit)); }
  create(body: FormData) { return this.api.post<any>('api/brands', body); }
  update(id: string, body: FormData) { return this.api.put<any>(`api/brands/${id}`, body); }
  delete(id: string) { return this.api.delete<{ message: string }>(`api/brands/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class ProductApi {
  constructor(private api: ApiService) {}
  getById(id: string) { return this.api.get<any>(`api/products/${id}`); }
  list(params?: { search?: string; category?: string; brand?: string; sort?: string; page?: number; limit?: number }) {
    const queryParts: string[] = [];
    if (params?.search?.trim()) queryParts.push(`search=${encodeURIComponent(params.search.trim())}`);
    if (params?.category) queryParts.push(`category=${encodeURIComponent(params.category)}`);
    if (params?.brand) queryParts.push(`brand=${encodeURIComponent(params.brand)}`);
    if (params?.sort) queryParts.push(`sort=${encodeURIComponent(params.sort)}`);
    if (params?.page !== undefined) queryParts.push(`page=${params.page}`);
    if (params?.limit !== undefined) queryParts.push(`limit=${params.limit}`);

    const queryStr = queryParts.length ? `?${queryParts.join('&')}` : '';
    return this.api.get<any>(`api/products${queryStr}`);
  }
  listAll(params?: { search?: string; category?: string; brand?: string; sort?: string }) {
    return fetchAllPages<any>((page, limit) => this.list({ ...params, page, limit }));
  }
  create(body: FormData) { return this.api.post<any>('api/products', body); }
  update(id: string, body: FormData) { return this.api.put<any>(`api/products/${id}`, body); }
  delete(id: string) { return this.api.delete<{ message: string }>(`api/products/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class OrderApi {
  constructor(private api: ApiService) {}
  list(page?: number, limit?: number, status?: string, search?: string) {
    const params = new URLSearchParams();
    if (page !== undefined) params.set('page', String(page));
    if (limit !== undefined) params.set('limit', String(limit));
    if (status && status !== 'all') params.set('status', status);
    if (search?.trim()) params.set('search', search.trim());
    const query = params.toString();
    return this.api.get<any>(`api/orders/admin/all${query ? `?${query}` : ''}`);
  }
  listAll() { return fetchAllPages<any>((page, limit) => this.list(page, limit)); }
  getById(id: string) { return this.api.get<any>(`api/orders/${id}`); }
  updateStatus(id: string, status: string) {
    return this.api.put<any>(`api/orders/${id}/status`, { status });
  }
}

@Injectable({ providedIn: 'root' })
export class UsersApi {
  constructor(private api: ApiService) {}
  list(page?: number, limit?: number, search?: string, role?: string) {
    const params = new URLSearchParams();
    if (page !== undefined) params.set('page', String(page));
    if (limit !== undefined) params.set('limit', String(limit));
    if (search?.trim()) params.set('search', search.trim());
    if (role && role !== 'all') params.set('role', role);
    const query = params.toString();
    return this.api.get<any>(`api/users${query ? `?${query}` : ''}`);
  }
  listAll() { return fetchAllPages<any>((page, limit) => this.list(page, limit)); }
  delete(id: string) { return this.api.delete<{ message: string }>(`api/users/${id}`); }
}
