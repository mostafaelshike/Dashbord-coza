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
      const productId =
        typeof item.product === 'string'
          ? item.product
          : item.productId ??
            item.product?.id ??
            item.product?._id ??
            item.productID ??
            '';
      const populatedProduct = item.product && typeof item.product === 'object' ? item.product : {};
      const product = productLookup?.get(String(productId)) ?? populatedProduct;
      const productName =
        product.title ??
        product.name ??
        item.productName ??
        item.productTitle ??
        item.title ??
        item.name ??
        'منتج';
      const imageValue =
        product.images ??
        product.image ??
        product.imageUrl ??
        product.thumbnail ??
        item.images ??
        item.image ??
        item.imageUrl ??
        item.productImage ??
        item.thumbnail ??
        [];
      const productImages = Array.isArray(imageValue) ? imageValue : [imageValue];
      return {
        ...item,
        productName: String(productName).trim() || 'منتج',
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
