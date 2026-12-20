import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { OrderApi, ProductApi } from '../../../../core/services/catalog-api';
import { NotificationService } from '../../../../core/services/notifaction';
import { environment } from '../../../../../environement/environement';

@Component({
  selector: 'app-details-order',
  standalone: false,
  templateUrl: './details-order.html',
  styleUrl: './details-order.css',
})
export class DetailsOrder implements OnInit, OnDestroy {
  isLoading = signal(true);
  hasError = signal(false);
  updatingStatus = signal(false);
  order = signal<any | null>(null);

  private orderId = '';
  private routeSub?: Subscription;

  readonly statusOptions = [
    { value: 'pending', label: 'قيد الانتظار', icon: 'bi-hourglass-split' },
    { value: 'processing', label: 'جاري التجهيز', icon: 'bi-box-seam' },
    { value: 'shipped', label: 'تم الشحن', icon: 'bi-truck' },
    { value: 'delivered', label: 'تم التوصيل', icon: 'bi-check-circle-fill' },
    { value: 'cancelled', label: 'ملغي', icon: 'bi-x-circle-fill' },
  ];

  readonly progressSteps = ['pending', 'processing', 'shipped', 'delivered'];

  constructor(
    private route: ActivatedRoute,
    private orderApi: OrderApi,
    private productApi: ProductApi,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      this.orderId = params.get('id') || '';
      if (this.orderId) {
        this.loadOrder();
      } else {
        this.isLoading.set(false);
        this.hasError.set(true);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  loadOrder(): void {
    if (!this.orderId) return;
    this.isLoading.set(true);
    this.hasError.set(false);

    this.orderApi.getById(this.orderId).subscribe({
      next: (res) => {
        const raw = res?.data ?? res?.order ?? res;
        if (!raw || (!raw._id && !raw.id)) {
          this.hasError.set(true);
          this.isLoading.set(false);
          return;
        }
        this.productApi.listAll().subscribe({
          next: (products) => {
            const productLookup = new Map<string, any>(
              products.map((product: any) => [String(product._id ?? product.id), product])
            );
            this.order.set(this.mapOrder(raw, productLookup));
            this.isLoading.set(false);
          },
          error: () => {
            this.order.set(this.mapOrder(raw));
            this.isLoading.set(false);
          },
        });
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  private mapOrder(raw: any, productLookup?: Map<string, any>): any {
    const address = raw.shippingAddress ?? {};
    const items = (raw.orderItems ?? raw.items ?? raw.cartItems ?? []).map((item: any) => {
      const populatedProduct = item.product && typeof item.product === 'object' ? item.product : {};
      const productId =
        typeof item.product === 'string'
          ? item.product
          : item.productId ??
            item.productID ??
            populatedProduct._id ??
            populatedProduct.id ??
            '';
      const product = (productId && productLookup?.get(productId)) ?? populatedProduct;
      const productName =
        this.findDeepText(
          [product, item, populatedProduct, item.productTitle],
          ['title', 'name', 'productTitle', 'productName', 'nameAr', 'name_en', 'label']
        ) || 'منتج';
      const productImages = this.findDeepImages([product, item, item.productImages]);
      return {
        ...item,
        productName,
        image: this.resolveImageUrl(productImages[0]),
        unitPrice: Number(item.price || 0),
        quantity: Number(item.quantity || 1),
      };
    });

    return {
      ...raw,
      id: raw._id ?? raw.id,
      date: raw.createdAt ? new Date(raw.createdAt).toLocaleString('ar-IQ') : '-',
      customerName: raw.user?.name ?? 'عميل المتجر',
      phone: raw.user?.phone ?? address.phone ?? '-',
      email: raw.user?.email ?? '-',
      city: address.city || '-',
      street: address.street || '-',
      details: address.details || '-',
      items,
      total: Number(raw.totalOrderPrice ?? 0),
      paymentMethod: raw.paymentMethod === 'OnlinePayment' ? 'دفع إلكتروني' : 'الدفع عند الاستلام',
      isPaid: !!raw.isPaid,
      status: raw.status || 'pending',
      statusLabel: this.statusOptions.find((s) => s.value === raw.status)?.label ?? raw.status ?? '-',
    };
  }

  private resolveImageUrl(image: unknown): string {
    const imagePath =
      typeof image === 'string'
        ? image
        : image && typeof image === 'object' && 'url' in image && typeof image.url === 'string'
          ? image.url
          : '';
    const source = imagePath.trim().replace(/\\/g, '/');
    if (!source) return '';
    if (/^(https?:|data:|blob:)/i.test(source) || source.startsWith('//') || source.startsWith('assets/')) {
      return source;
    }

    const baseUrl = environment.baseUrl.replace(/\/$/, '');
    if (source.startsWith('/')) return `${baseUrl}${source}`;
    if (source.startsWith('uploads/')) return `${baseUrl}/${source}`;
    return `${baseUrl}/uploads/${source}`;
  }

  private findDeepValue(value: unknown, keys: string[], depth = 0): string {
    if (!value || depth > 5 || typeof value === 'string') return '';
    if (Array.isArray(value)) {
      for (const entry of value) {
        const result = this.findDeepValue(entry, keys, depth + 1);
        if (result) return result;
      }
      return '';
    }
    if (typeof value !== 'object') return '';
    const record = value as Record<string, unknown>;
    for (const key of keys) {
      if (typeof record[key] === 'string' && record[key]) return record[key] as string;
    }
    for (const nested of Object.values(record)) {
      const result = this.findDeepValue(nested, keys, depth + 1);
      if (result) return result;
    }
    return '';
  }

  private findDeepText(values: unknown[], keys: string[]): string {
    for (const value of values) {
      const found = this.findDeepTextInValue(value, keys, 0);
      if (found) return found.trim();
    }
    return '';
  }

  private findDeepTextInValue(value: unknown, keys: string[], depth: number): string {
    if (!value || depth > 5 || typeof value !== 'object') return '';
    const record = value as Record<string, unknown>;
    for (const key of keys) {
      if (typeof record[key] === 'string' && record[key].trim()) return record[key];
    }
    for (const nested of Object.values(record)) {
      const result = this.findDeepTextInValue(nested, keys, depth + 1);
      if (result) return result;
    }
    return '';
  }

  private findDeepImages(values: unknown[]): unknown[] {
    const images: unknown[] = [];
    const visit = (value: unknown, depth = 0): void => {
      if (!value || depth > 5) return;
      if (typeof value === 'string') {
        if (/^(https?:|data:|blob:|\/|uploads\/|assets\/)/i.test(value)) images.push(value);
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((entry) => visit(entry, depth + 1));
        return;
      }
      if (typeof value !== 'object') return;
      const record = value as Record<string, unknown>;
      for (const key of ['images', 'image', 'imageUrl', 'productImage', 'thumbnail', 'url']) {
        if (record[key] !== undefined) visit(record[key], depth + 1);
      }
      for (const nested of Object.values(record)) visit(nested, depth + 1);
    };
    values.forEach((value) => visit(value));
    return [...new Set(images)];
  }

  updateStatus(nextStatus: string): void {
    const current = this.order();
    if (!current || !nextStatus || nextStatus === current.status || this.updatingStatus()) return;

    this.updatingStatus.set(true);
    this.orderApi.updateStatus(current.id, nextStatus).subscribe({
      next: (updated) => {
        const raw = updated?.data ?? updated?.order ?? updated;
        this.order.set(this.mapOrder(raw));
        this.updatingStatus.set(false);
        this.notifications.success('تم تحديث حالة الطلب بنجاح');
      },
      error: () => {
        this.updatingStatus.set(false);
      },
    });
  }

  isStepDone(step: string): boolean {
    const current = this.order();
    if (!current || current.status === 'cancelled') return false;
    return this.progressSteps.indexOf(step) <= this.progressSteps.indexOf(current.status);
  }

  stepLabel(step: string): string {
    return this.statusOptions.find((s) => s.value === step)?.label ?? step;
  }

  stepIcon(step: string): string {
    return this.statusOptions.find((s) => s.value === step)?.icon ?? 'bi-circle';
  }

  printOrder(): void {
    window.print();
  }

  hideBrokenImage(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement) image.style.display = 'none';
  }
}
