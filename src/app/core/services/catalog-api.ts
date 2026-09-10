import { Injectable } from '@angular/core';
import { ApiService } from './api-services';

@Injectable({ providedIn: 'root' })
export class CategoryApi {
  constructor(private api: ApiService) {}
  list() { return this.api.get<any[]>('api/categories'); }
  create(body: FormData) { return this.api.post<any>('api/categories', body); }
  update(id: string, body: FormData) { return this.api.put<any>(`api/categories/${id}`, body); }
  delete(id: string) { return this.api.delete<{ message: string }>(`api/categories/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class BrandApi {
  constructor(private api: ApiService) {}
  list() { return this.api.get<any[]>('api/brands'); }
  create(body: FormData) { return this.api.post<any>('api/brands', body); }
  update(id: string, body: FormData) { return this.api.put<any>(`api/brands/${id}`, body); }
  delete(id: string) { return this.api.delete<{ message: string }>(`api/brands/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class ProductApi {
  constructor(private api: ApiService) {}
  list() { return this.api.get<any[]>('api/products'); }
  create(body: FormData) { return this.api.post<any>('api/products', body); }
  update(id: string, body: FormData) { return this.api.put<any>(`api/products/${id}`, body); }
  delete(id: string) { return this.api.delete<{ message: string }>(`api/products/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class OrderApi {
  constructor(private api: ApiService) {}
  list() { return this.api.get<any[]>('api/orders/admin/all'); }
  getById(id: string) { return this.api.get<any>(`api/orders/${id}`); }
  updateStatus(id: string, status: string) {
    return this.api.put<any>(`api/orders/${id}/status`, { status });
  }
}

@Injectable({ providedIn: 'root' })
export class UsersApi {
  constructor(private api: ApiService) {}
  list() { return this.api.get<any[]>('api/users'); }
}
