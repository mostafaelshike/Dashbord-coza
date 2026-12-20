import { Component, OnInit, ViewChild, signal } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexGrid,
  ApexLegend,
  ApexPlotOptions,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
  ChartComponent,
} from 'ng-apexcharts';
import {
  BrandApi,
  CategoryApi,
  OrderApi,
  ProductApi,
  UsersApi,
} from '../../../../core/services/catalog-api';

export type ChartOptions = {
  series: ApexAxisChartSeries | number[];
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis | ApexYAxis[];
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  tooltip: ApexTooltip;
  legend: ApexLegend;
  plotOptions: ApexPlotOptions;
  colors: string[];
  labels: string[];
};

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'قيد الانتظار',
  processing: 'جاري التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};

@Component({
  selector: 'app-statistics',
  standalone: false,
  templateUrl: './statistics.html',
  styleUrl: './statistics.css',
})
export class Statistics implements OnInit {
  @ViewChild('chart') chart!: ChartComponent;

  isLoading = signal(true);
  hasError = signal(false);

  totalRevenue = signal(0);
  totalOrders = signal(0);
  deliveredOrders = signal(0);
  pendingOrders = signal(0);
  totalUsers = signal(0);
  totalProducts = signal(0);
  totalCategories = signal(0);
  totalBrands = signal(0);

  recentOrders = signal<any[]>([]);
  hasRevenueChartData = signal(false);
  hasCategoryChartData = signal(false);

  public salesAnalyticsOptions: Partial<ChartOptions> = {};
  public categoriesPerformanceOptions: Partial<ChartOptions> = {};

  constructor(
    private ordersApi: OrderApi,
    private productsApi: ProductApi,
    private usersApi: UsersApi,
    private categoriesApi: CategoryApi,
    private brandsApi: BrandApi
  ) {
    this.initChartDefaults();
  }

  ngOnInit(): void {
    this.loadOverview();
  }

  private initChartDefaults(): void {
    this.salesAnalyticsOptions = {
      series: [{ name: 'إجمالي المبيعات (د.ع)', data: [] }],
      chart: {
        height: 330,
        type: 'bar',
        toolbar: { show: false },
        fontFamily: 'Cairo, sans-serif',
      },
      colors: ['#e9a834'],
      plotOptions: {
        bar: {
          borderRadius: 8,
          columnWidth: '48%',
        },
      },
      dataLabels: { enabled: false },
      xaxis: { categories: [] },
      yaxis: {
        labels: {
          formatter: (val: number) => Number(val || 0).toLocaleString('en-US'),
        },
      },
      grid: { borderColor: '#f1f5f9', strokeDashArray: 4 },
      tooltip: {
        y: {
          formatter: (val: number) => `${Number(val || 0).toLocaleString('en-US')} د.ع`,
        },
      },
    };

    this.categoriesPerformanceOptions = {
      series: [],
      chart: {
        type: 'donut',
        height: 310,
        fontFamily: 'Cairo, sans-serif',
      },
      labels: [],
      colors: ['#e9a834', '#1e293b', '#10b981', '#3b82f6', '#ef4444', '#64748b'],
      legend: { position: 'bottom' },
      dataLabels: { enabled: true },
    };
  }

  loadOverview(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    let failedCount = 0;

    forkJoin({
      orders: this.ordersApi.listAll().pipe(
        catchError(() => {
          failedCount++;
          return of(null);
        })
      ),
      products: this.productsApi.listAll().pipe(
        catchError(() => {
          failedCount++;
          return of(null);
        })
      ),
      users: this.usersApi.listAll().pipe(
        catchError(() => {
          failedCount++;
          return of(null);
        })
      ),
      categories: this.categoriesApi.listAll().pipe(
        catchError(() => {
          failedCount++;
          return of(null);
        })
      ),
      brands: this.brandsApi.listAll().pipe(
        catchError(() => {
          failedCount++;
          return of(null);
        })
      ),
    }).subscribe(({ orders, products, users, categories, brands }) => {
      if (failedCount === 5) {
        this.hasError.set(true);
        this.isLoading.set(false);
        return;
      }

      const ordersArr = Array.isArray(orders) ? orders : [];
      const productsArr = Array.isArray(products) ? products : [];
      const usersArr = Array.isArray(users) ? users : [];
      const categoriesArr = Array.isArray(categories) ? categories : [];
      const brandsArr = Array.isArray(brands) ? brands : [];

      const activeOrders = ordersArr.filter((o) => o.status !== 'cancelled');
      const revenue = activeOrders.reduce((sum, o) => sum + Number(o.totalOrderPrice || 0), 0);

      this.totalRevenue.set(revenue);
      this.totalOrders.set(ordersArr.length);
      this.deliveredOrders.set(ordersArr.filter((o) => o.status === 'delivered').length);
      this.pendingOrders.set(ordersArr.filter((o) => o.status === 'pending').length);
      this.totalUsers.set(usersArr.length);
      this.totalProducts.set(productsArr.length);
      this.totalCategories.set(categoriesArr.length);
      this.totalBrands.set(brandsArr.length);

      const sortedRecent = [...ordersArr]
        .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
        .slice(0, 6)
        .map((o) => ({
          id: o._id || o.id,
          customerName: o.user?.name || 'عميل',
          phone: o.user?.phone || o.shippingAddress?.phone || '-',
          total: Number(o.totalOrderPrice || 0),
          itemsCount: Array.isArray(o.orderItems) ? o.orderItems.length : 0,
          status: o.status || 'pending',
          statusLabel: STATUS_LABELS[o.status] ?? o.status ?? '-',
          isPaid: !!o.isPaid,
          date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('ar-IQ') : '-',
        }));
      this.recentOrders.set(sortedRecent);

      this.buildRevenueChart(ordersArr);
      this.buildDistributionChart(ordersArr, productsArr);

      this.isLoading.set(false);
    });
  }

  private buildRevenueChart(orders: any[]): void {
    const monthlyTotals = new Map<string, { label: string; total: number; sortKey: number }>();

    for (const order of orders) {
      if (order.status === 'cancelled' || !order.createdAt) continue;
      const d = new Date(order.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${ARABIC_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      const prev = monthlyTotals.get(key) ?? {
        label,
        total: 0,
        sortKey: d.getFullYear() * 100 + d.getMonth(),
      };
      prev.total += Number(order.totalOrderPrice || 0);
      monthlyTotals.set(key, prev);
    }

    const sorted = Array.from(monthlyTotals.values())
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(-9);

    this.hasRevenueChartData.set(sorted.length > 0);
    this.salesAnalyticsOptions = {
      ...this.salesAnalyticsOptions,
      series: [
        {
          name: 'المبيعات الشهرية (د.ع)',
          data: sorted.map((m) => m.total),
        },
      ],
      xaxis: {
        categories: sorted.map((m) => m.label),
      },
    };
  }

  private buildDistributionChart(orders: any[], products: any[]): void {
    const categoryCounts = new Map<string, number>();

    for (const product of products) {
      const catName = product.category?.name ?? (typeof product.category === 'string' ? product.category : '');
      if (!catName) continue;
      categoryCounts.set(catName, (categoryCounts.get(catName) ?? 0) + 1);
    }

    if (categoryCounts.size > 0) {
      const entries = Array.from(categoryCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
      this.hasCategoryChartData.set(true);
      this.categoriesPerformanceOptions = {
        ...this.categoriesPerformanceOptions,
        labels: entries.map(([name]) => name),
        series: entries.map(([, count]) => count),
      };
      return;
    }

    if (orders.length > 0) {
      const statusEntries = Object.entries(STATUS_LABELS)
        .map(([key, label]) => [label, orders.filter((o) => o.status === key).length] as const)
        .filter(([, count]) => count > 0);

      this.hasCategoryChartData.set(statusEntries.length > 0);
      this.categoriesPerformanceOptions = {
        ...this.categoriesPerformanceOptions,
        labels: statusEntries.map(([label]) => label),
        series: statusEntries.map(([, count]) => count),
      };
      return;
    }

    this.hasCategoryChartData.set(false);
  }

  get completionRate(): number {
    const total = this.totalOrders();
    if (!total) return 0;
    return Math.round((this.deliveredOrders() / total) * 100);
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
}
