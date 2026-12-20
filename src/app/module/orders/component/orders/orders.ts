import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { OrderApi, ProductApi } from '../../../../core/services/catalog-api';
import { NotificationService } from '../../../../core/services/notifaction';
import { environment } from '../../../../../environement/environement';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit, OnDestroy {
  activeTab = 'all';
  paymentFilter = 'all';
  sortBy: 'newest' | 'oldest' | 'highest' = 'newest';
  ordersList: any[] = [];
  currentPage = 1;
  pageSize = 10;
  selectedOrder: any | null = null;
  searchTerm = '';
  updatingOrderId: string | null = null;
  isLoading = true;
  hasError = false;
  private pageScrollLocked = false;

  readonly statusOptions = [
    { value: 'pending', label: 'قيد الانتظار' },
    { value: 'processing', label: 'جاري التجهيز' },
    { value: 'shipped', label: 'تم الشحن' },
    { value: 'delivered', label: 'تم التوصيل' },
    { value: 'cancelled', label: 'ملغي' },
  ];

  constructor(
    private ordersApi: OrderApi,
    private productApi: ProductApi,
    private notification: NotificationService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  ngOnDestroy(): void {
    this.restorePageScroll();
  }

  get totalOrders(): number {
    return this.ordersList.length;
  }

  loadOrders(): void {
    this.isLoading = true;
    this.hasError = false;

    this.ordersApi.listAll().subscribe({
      next: (orders) => {
        this.productApi.listAll().subscribe({
          next: (products) => {
            const productLookup = new Map<string, any>(
              products.map((product: any) => [String(product._id ?? product.id), product])
            );
            this.ordersList = orders.map((order: any) => this.mapOrder(order, productLookup));
            this.finishOrdersLoad();
          },
          error: () => {
            this.ordersList = orders.map((order: any) => this.mapOrder(order));
            this.finishOrdersLoad();
          },
        });
      },
      error: () => {
        this.hasError = true;
        this.isLoading = false;
        this.changeDetector.detectChanges();
      },
    });
  }

  private finishOrdersLoad(): void {
    this.currentPage = 1;
    this.isLoading = false;
    this.changeDetector.detectChanges();
  }

  private mapOrder(order: any, productLookup?: Map<string, any>): any {
    const address = order.shippingAddress ?? {};
    const items = (order.orderItems ?? order.items ?? order.cartItems ?? []).map((item: any) => {
      const populatedProduct = item.product && typeof item.product === 'object' ? item.product : {};
      const productId =
        typeof item.product === 'string'
          ? item.product
          : item.productId ??
            item.productID ??
            populatedProduct._id ??
            populatedProduct.id ??
            '';
      const product = this.findCatalogProduct(productId, populatedProduct, productLookup);
      const productName =
        this.findDeepText(
          [product, item, populatedProduct, item.productTitle],
          ['title', 'name', 'productTitle', 'productName', 'nameAr', 'name_en', 'label']
        ) || '—';
      const productImages = this.findDeepImages([product, item, item.productImages]);
      return {
        ...item,
        productName,
        images: productImages.map((image: unknown) => this.resolveImageUrl(image)).filter(Boolean),
      };
    });
    return {
      ...order,
      id: order._id ?? order.id,
      orderId: order._id ?? order.id,
      createdAtMs: order.createdAt ? new Date(order.createdAt).getTime() : 0,
      date: order.createdAt ? new Date(order.createdAt).toLocaleString('ar-IQ') : '-',
      customerName: order.user?.name ?? '-',
      phone: order.user?.phone ?? address.phone ?? '-',
      email: order.user?.email ?? '-',
      items,
      productsText: items.map((item: any) => `${item.productName} x${item.quantity}`).join('، '),
      totalNumber: Number(order.totalOrderPrice ?? 0),
      amount: `${Number(order.totalOrderPrice ?? 0).toLocaleString('en-US')} د.ع`,
      shippingAddress: [address.city, address.street, address.details].filter(Boolean).join('، '),
      rawPaymentMethod: order.paymentMethod || 'CashOnDelivery',
      paymentMethod: order.paymentMethod === 'OnlinePayment' ? 'دفع إلكتروني' : 'الدفع عند الاستلام',
      paymentStatus: order.isPaid ? 'مدفوع بالكامل' : 'غير مدفوع',
      statusClass: order.isPaid ? 'paid' : 'unpaid',
      statusLabel:
        this.statusOptions.find((status) => status.value === order.status)?.label ?? order.status ?? '-',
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

  private findCatalogProduct(
    productId: string,
    populatedProduct: any,
    productLookup?: Map<string, any>
  ): any {
    const directId = typeof productId === 'string' ? productId : '';
    return (directId && productLookup?.get(directId)) ?? populatedProduct;
  }

  private findDeepValue(value: unknown, keys: string[], depth = 0): string {
    if (!value || depth > 5) return '';
    if (typeof value === 'string') return '';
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
    if (!value || depth > 5) return '';
    if (typeof value !== 'object') return '';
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

  hideBrokenImage(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement) image.style.display = 'none';
  }

  displayProductName(name: string): string {
    return name?.trim() || '—';
  }

  openDetails(order: any): void {
    this.selectedOrder = order;
    document.body.style.overflow = 'hidden';
    this.pageScrollLocked = true;
  }

  closeDetails(): void {
    this.selectedOrder = null;
    this.restorePageScroll();
  }

  private restorePageScroll(): void {
    if (!this.pageScrollLocked) return;
    document.body.style.removeProperty('overflow');
    this.pageScrollLocked = false;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedOrder) {
      this.closeDetails();
    }
  }

  get filteredOrders(): any[] {
    const term = this.searchTerm.trim().toLowerCase();
    const list = this.ordersList.filter((order) => {
      const matchesTab = this.activeTab === 'all' || order.status === this.activeTab;
      const matchesPayment =
        this.paymentFilter === 'all' ||
        (this.paymentFilter === 'OnlinePayment'
          ? order.rawPaymentMethod === 'OnlinePayment'
          : order.rawPaymentMethod !== 'OnlinePayment');
      const matchesTerm =
        !term ||
        `${order.orderId} ${order.customerName} ${order.phone} ${order.email} ${order.productsText}`
          .toLowerCase()
          .includes(term);
      return matchesTab && matchesPayment && matchesTerm;
    });

    return list.sort((a, b) => {
      if (this.sortBy === 'oldest') return a.createdAtMs - b.createdAtMs;
      if (this.sortBy === 'highest') return b.totalNumber - a.totalNumber;
      return b.createdAtMs - a.createdAtMs;
    });
  }

  get pagedOrders(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredOrders.slice(start, start + this.pageSize);
  }

  countByStatus(status: string): number {
    return this.ordersList.filter((order) => order.status === status).length;
  }

  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.activeTab = 'all';
    this.paymentFilter = 'all';
    this.sortBy = 'newest';
    this.currentPage = 1;
  }

  onPaymentFilterChange(value: string): void {
    this.paymentFilter = value;
    this.currentPage = 1;
  }

  onSortChange(value: 'newest' | 'oldest' | 'highest'): void {
    this.sortBy = value;
    this.currentPage = 1;
  }

  changePage(page: number): void {
    this.currentPage = page;
  }

  changePageSize(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'delivered':
        return 'ds-badge--success';
      case 'processing':
      case 'shipped':
        return 'ds-badge--info';
      case 'cancelled':
        return 'ds-badge--danger';
      default:
        return 'ds-badge--warning';
    }
  }

  updateStatus(order: any, status: string): void {
    const previousStatus = order.status;
    if (!status || status === previousStatus) return;

    this.updatingOrderId = order.id;
    this.ordersApi.updateStatus(order.id, status).subscribe({
      next: (updated) => {
        const raw = updated?.data ?? updated?.order ?? updated;
        const index = this.ordersList.findIndex((item) => item.id === order.id);
        if (index !== -1) {
          this.ordersList[index] = this.mapOrder(raw);
          if (this.selectedOrder?.id === order.id) this.selectedOrder = this.ordersList[index];
        }
        const lastPage = Math.max(1, Math.ceil(this.filteredOrders.length / this.pageSize));
        this.currentPage = Math.min(this.currentPage, lastPage);
        this.notification.success('تم تحديث حالة الطلب بنجاح');
        this.updatingOrderId = null;
        this.changeDetector.detectChanges();
      },
      error: () => {
        order.status = previousStatus;
        this.updatingOrderId = null;
        this.changeDetector.detectChanges();
      },
    });
  }

  filterOrders(tab: string): void {
    this.activeTab = tab;
    this.currentPage = 1;
  }

  exportOrdersCsv(): void {
    const rows = this.filteredOrders;
    if (!rows.length) {
      this.notification.warning('لا توجد طلبات مطابقة للتصدير حالياً');
      return;
    }

    const escapeCsv = (val: unknown): string => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };

    const header = ['رقم الطلب', 'العميل', 'الهاتف', 'البريد', 'المنتجات', 'الإجمالي', 'الدفع', 'حالة الدفع', 'الحالة', 'التاريخ'];
    const lines = rows.map((o) =>
      [
        o.orderId,
        o.customerName,
        o.phone,
        o.email,
        o.productsText,
        o.amount,
        o.paymentMethod,
        o.paymentStatus,
        o.statusLabel,
        o.date,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = '\uFEFF' + [header.map(escapeCsv).join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zubain-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    this.notification.info(`تم تصدير ${rows.length} طلب إلى ملف CSV`);
  }
}
