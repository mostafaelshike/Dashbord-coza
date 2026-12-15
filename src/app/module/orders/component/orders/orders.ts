import { ChangeDetectorRef, Component, OnInit } from '@angular/core'; 
import { OrderApi } from '../../../../core/services/catalog-api'; 
import { NotificationService } from '../../../../core/services/notifaction'; 
import { environment } from '../../../../../environement/environement';
 
@Component({ 
  selector: 'app-orders', 
  standalone: false, 
  templateUrl: './orders.html', 
  styleUrl: './orders.css', 
}) 
export class Orders implements OnInit {
  activeTab: string = 'all'; 
  ordersList: any[] = []; 
  currentPage = 1;
  pageSize = 10;
  selectedOrder: any | null = null;
  searchTerm = ''; 
  updatingOrderId: string | null = null; 
  isLoading: boolean = true;
 
  readonly statusOptions = [ 
    { value: 'pending', label: 'قيد الانتظار' }, 
    { value: 'processing', label: 'جاري التجهيز' }, 
    { value: 'shipped', label: 'تم الشحن' }, 
    { value: 'delivered', label: 'تم التوصيل' }, 
    { value: 'cancelled', label: 'ملغي' } 
  ]; 
 
  constructor( 
    private ordersApi: OrderApi, 
    private notification: NotificationService,
    private changeDetector: ChangeDetectorRef
  ) {} 
 
  ngOnInit(): void { 
    this.loadOrders(); 
  } 
 
  get totalOrders(): number {
    return this.ordersList.length;
  }

  loadOrders(): void {
    this.isLoading = true;
    
    this.ordersApi.listAll().subscribe({
      next: (orders) => {
        this.ordersList = orders.map((order: any) => this.mapOrder(order));
        this.currentPage = 1;
        this.isLoading = false; 
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.notification.show('تعذر تحميل الطلبات، حاول مرة أخرى', 'error');
        this.isLoading = false;
        this.changeDetector.detectChanges();
      }
    });
  } 
 
  private mapOrder(order: any): any { 
    const address = order.shippingAddress ?? {}; 
    const items = (order.orderItems ?? []).map((item: any) => {
      const productImages = Array.isArray(item.product?.images)
        ? item.product.images
        : item.product?.images
          ? [item.product.images]
          : [];
      return {
        ...item,
        productName: item.product?.title ?? item.product?.name ?? item.productName ?? item.title ?? item.name ?? '—',
        images: productImages.map((image: unknown) => this.resolveImageUrl(image)).filter(Boolean)
      };
    });
    return { 
      ...order, 
      id: order._id ?? order.id,
      orderId: order._id ?? order.id,
      date: order.createdAt ? new Date(order.createdAt).toLocaleString('ar-IQ') : '-', 
      customerName: order.user?.name ?? '-', 
      phone: order.user?.phone ?? address.phone ?? '-', 
      email: order.user?.email ?? '-', 
      items,
      productsText: items.map((item: any) => `${item.productName} x${item.quantity}`).join('، '),
      amount: `${order.totalOrderPrice ?? 0} د.ع`, 
      shippingAddress: [address.city, address.street, address.details].filter(Boolean).join('، '), 
      paymentMethod: order.paymentMethod === 'OnlinePayment' ? 'دفع إلكتروني' : 'الدفع عند الاستلام', 
      paymentStatus: order.isPaid ? 'مدفوع بالكامل' : 'غير مدفوع', 
      statusClass: order.isPaid ? 'paid' : 'unpaid',
      statusLabel: this.statusOptions.find(status => status.value === order.status)?.label ?? order.status ?? '-'
    }; 
  } 

  private resolveImageUrl(image: unknown): string {
    const imagePath = typeof image === 'string'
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

  hideBrokenImage(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement) image.style.display = 'none';
  }

  displayProductName(name: string): string {
    const words = name.trim().split(/\s+/);
    return words.length > 3 ? `... ${words.slice(-3).join(' ')}` : name;
  }

  openDetails(order: any): void {
    this.selectedOrder = order;
  }

  closeDetails(): void {
    this.selectedOrder = null;
  }
 
  get filteredOrders(): any[] { 
    const term = this.searchTerm.trim().toLowerCase();
    return this.ordersList.filter(order =>
      (this.activeTab === 'all' || order.status === this.activeTab) &&
      (!term || `${order.orderId} ${order.customerName} ${order.phone} ${order.email}`.toLowerCase().includes(term))
    );
  }

  get pagedOrders(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredOrders.slice(start, start + this.pageSize);
  } 
 
  countByStatus(status: string): number { 
    return this.ordersList.filter(order => order.status === status).length;
  } 

  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.currentPage = 1;
  }

  changePage(page: number): void {
    this.currentPage = page;
  }

  changePageSize(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
  }
 
  updateStatus(order: any, status: string): void { 
    const previousStatus = order.status; 
    if (!status || status === previousStatus) return; 
 
    this.updatingOrderId = order.id; 
    this.ordersApi.updateStatus(order.id, status).subscribe({ 
      next: updated => { 
        const index = this.ordersList.findIndex(item => item.id === order.id); 
        if (index !== -1) {
          this.ordersList[index] = this.mapOrder(updated);
          if (this.selectedOrder?.id === order.id) this.selectedOrder = this.ordersList[index];
        }
        const lastPage = Math.max(1, Math.ceil(this.filteredOrders.length / this.pageSize));
        this.currentPage = Math.min(this.currentPage, lastPage);
        this.notification.show('تم تحديث حالة الطلب بنجاح'); 
        this.updatingOrderId = null; 
        this.changeDetector.detectChanges();
      }, 
      error: () => { 
        order.status = previousStatus; 
        this.notification.show('تعذر تحديث حالة الطلب، حاول مرة أخرى', 'error'); 
        this.updatingOrderId = null; 
        this.changeDetector.detectChanges();
      } 
    }); 
  } 
 
  filterOrders(tab: string): void { 
    this.activeTab = tab; 
    this.currentPage = 1;
  } 
}