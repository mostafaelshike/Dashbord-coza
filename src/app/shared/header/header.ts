import { CommonModule, Location } from '@angular/common';
import { Component, ElementRef, HostListener, Input, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth';
import { ConfirmDialogService } from '../../core/services/dialog';
import { NotificationService } from '../../core/services/notifaction';
import { SidebarToggleService } from '../sidebar-toggle.service';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

const ROUTE_BREADCRUMBS: Record<string, BreadcrumbItem[]> = {
  '/dashboard/statistics': [{ label: 'الإحصائيات العامة' }],
  '/dashboard/sections': [{ label: 'إدارة الأقسام' }],
  '/dashboard/sections/add': [
    { label: 'إدارة الأقسام', route: '/dashboard/sections' },
    { label: 'إضافة قسم جديد' },
  ],
  '/dashboard/brands': [{ label: 'العلامات التجارية' }],
  '/dashboard/product': [{ label: 'كتالوج المنتجات' }],
  '/dashboard/orders': [{ label: 'إدارة الطلبات' }],
  '/dashboard/users': [{ label: 'المستخدمين والصلاحيات' }],
  '/dashboard/sting': [{ label: 'الإعدادات والملف الشخصي' }],
};

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit, OnDestroy {
  @Input() pageTitle = '';
  @Input() showBackBtn = false;
  @Input() breadcrumbs?: BreadcrumbItem[];

  sidebarHidden = signal(false);
  isMobileViewport = signal(typeof window !== 'undefined' ? window.innerWidth <= 767 : false);
  notificationsOpen = signal(false);
  profileMenuOpen = signal(false);
  currentUrl = signal('');

  userName = signal('مدير النظام');
  userHandle = signal('admin@zubain.online');
  userRoleLabel = signal('مدير عام');

  readonly notificationsHistory;
  readonly unreadCount = computed(() =>
    this.notificationsHistory().filter((item) => !item.read).length
  );

  readonly resolvedBreadcrumbs = computed<BreadcrumbItem[]>(() => {
    if (this.breadcrumbs?.length) return this.breadcrumbs;
    const url = this.currentUrl().split('?')[0];
    if (url.startsWith('/dashboard/details-order/')) {
      return [
        { label: 'إدارة الطلبات', route: '/dashboard/orders' },
        { label: 'تفاصيل الطلب' },
      ];
    }
    return ROUTE_BREADCRUMBS[url] ?? (this.pageTitle ? [{ label: this.pageTitle }] : []);
  });

  private subs = new Subscription();

  constructor(
    private location: Location,
    private router: Router,
    private sidebarToggle: SidebarToggleService,
    private auth: AuthService,
    private confirmDialog: ConfirmDialogService,
    private notificationService: NotificationService,
    private elementRef: ElementRef<HTMLElement>
  ) {
    this.notificationsHistory = this.notificationService.history;
  }

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.userName.set(user.name || 'مدير النظام');
      this.userHandle.set(user.email || user.phone || 'admin@zubain.online');
      this.userRoleLabel.set(user.role === 'admin' ? 'مدير النظام' : 'مشرف');
    }

    this.currentUrl.set(this.router.url);

    this.subs.add(
      this.sidebarToggle.visible$.subscribe((visible) => {
        this.sidebarHidden.set(!visible);
      })
    );

    this.subs.add(
      this.router.events
        .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
        .subscribe((event) => {
          this.currentUrl.set(event.urlAfterRedirects);
          this.closeAllDropdowns();
        })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.isMobileViewport.set(window.innerWidth <= 767);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.closeAllDropdowns();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeAllDropdowns();
  }

  toggleSidebar(): void {
    window.dispatchEvent(new CustomEvent('dashboard-sidebar-toggle'));
  }

  goBack(): void {
    this.location.back();
  }

  toggleNotifications(): void {
    const next = !this.notificationsOpen();
    this.profileMenuOpen.set(false);
    this.notificationsOpen.set(next);
    if (next && this.unreadCount() > 0) {
      this.notificationService.markAllRead();
    }
  }

  toggleProfileMenu(): void {
    const next = !this.profileMenuOpen();
    this.notificationsOpen.set(false);
    this.profileMenuOpen.set(next);
  }

  clearNotifications(): void {
    this.notificationService.clearHistory();
  }

  closeAllDropdowns(): void {
    this.notificationsOpen.set(false);
    this.profileMenuOpen.set(false);
  }

  async logout(): Promise<void> {
    this.closeAllDropdowns();
    const confirmed = await this.confirmDialog.open({
      title: 'تأكيد تسجيل الخروج',
      message: 'هل أنت متأكد من رغبتك في تسجيل الخروج من لوحة التحكم؟',
      confirmText: 'تسجيل الخروج',
      cancelText: 'إلغاء',
      variant: 'primary',
      icon: 'bi-box-arrow-right',
    });

    if (confirmed) {
      this.auth.logout();
    }
  }

  formatTime(date: Date): string {
    return new Intl.DateTimeFormat('ar-IQ', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
}
