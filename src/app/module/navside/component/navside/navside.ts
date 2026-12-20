import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { NAV_GROUPS, NAVBAR_DATA, NavGroup, NavItem } from '../../../../shared/nav-data';
import { AuthService } from '../../../../core/services/auth';
import { ConfirmDialogService } from '../../../../core/services/dialog';
import { SidebarToggleService } from '../../../../shared/sidebar-toggle.service';

@Component({
  selector: 'app-navside',
  standalone: false,
  templateUrl: './navside.html',
  styleUrl: './navside.css',
})
export class Navside implements OnInit, OnDestroy {
  isCollapsed = false;

  @Input() mobileOpen = false;
  @Input() desktopHidden = false;

  navbarData: NavItem[] = NAVBAR_DATA;
  navGroups: NavGroup[] = NAV_GROUPS;

  hoveredTooltip = signal<{ label: string; top: number; right: number } | null>(null);
  currentUserName = signal('مدير النظام');
  currentUserRole = signal('مدير عام');

  @Output() onToggleSideNav = new EventEmitter<boolean>();

  private routerSub?: Subscription;

  constructor(
    private router: Router,
    private auth: AuthService,
    private confirmDialog: ConfirmDialogService,
    private sidebarToggle: SidebarToggleService
  ) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (user?.name) {
      this.currentUserName.set(user.name);
    }
    this.currentUserRole.set(user?.role === 'admin' ? 'مدير النظام' : 'مشرف');

    this.checkScreenSize();
    this.syncOpenSubmenuWithUrl(this.router.url);

    this.routerSub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.syncOpenSubmenuWithUrl(event.urlAfterRedirects);
        this.hoveredTooltip.set(null);
      });
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    if (window.innerWidth <= 767) {
      this.isCollapsed = false;
      this.syncOpenSubmenuWithUrl(this.router.url);
    } else if (window.innerWidth <= 1024) {
      this.isCollapsed = true;
      this.navbarData.forEach((item) => {
        item.isOpen = false;
      });
    } else {
      this.isCollapsed = false;
      this.syncOpenSubmenuWithUrl(this.router.url);
    }

    this.emitNavState();
  }

  private syncOpenSubmenuWithUrl(url: string): void {
    if (this.isCollapsed) return;
    this.navbarData.forEach((item) => {
      if (item.children?.length) {
        item.isOpen = item.children.some((child) => url.startsWith(child.path));
      }
    });
  }

  closeMobileSidebar(): void {
    if (window.innerWidth <= 767) {
      this.onToggleSideNav.emit(false);
    }
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    this.hoveredTooltip.set(null);

    if (this.isCollapsed) {
      this.navbarData.forEach((item) => {
        item.isOpen = false;
      });
    } else {
      this.syncOpenSubmenuWithUrl(this.router.url);
    }

    this.emitNavState();
  }

  showDesktopSidebar(): void {
    this.desktopHidden = false;
    this.isCollapsed = window.innerWidth <= 1024 && window.innerWidth > 767 ? false : false;
    this.syncOpenSubmenuWithUrl(this.router.url);
    this.emitNavState();
  }

  handleItemClick(item: NavItem): void {
    if (this.isCollapsed) {
      this.isCollapsed = false;
      this.emitNavState();
    }

    if (item.children && item.children.length > 0) {
      const nextOpen = !item.isOpen;
      this.navbarData.forEach((navItem) => {
        if (navItem !== item && navItem.children) {
          navItem.isOpen = false;
        }
      });
      item.isOpen = nextOpen;

      if (nextOpen && !this.isParentActive(item)) {
        this.router.navigateByUrl(item.children[0].path);
        this.closeMobileSidebar();
      }
      return;
    }

    this.closeMobileSidebar();
  }

  isParentActive(item: NavItem): boolean {
    if (!item.children) {
      return false;
    }
    return item.children.some((child) => this.router.url.startsWith(child.path));
  }

  showTooltip(event: MouseEvent, label: string): void {
    if (!this.isCollapsed || window.innerWidth <= 767) return;
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    this.hoveredTooltip.set({
      label,
      top: rect.top + rect.height / 2,
      right: window.innerWidth - rect.left + 12,
    });
  }

  hideTooltip(): void {
    this.hoveredTooltip.set(null);
  }

  private emitNavState(): void {
    this.sidebarToggle.setCollapsed(this.isCollapsed);
    this.onToggleSideNav.emit(!this.isCollapsed);
  }

  async openLogoutDialog(): Promise<void> {
    const confirmed = await this.confirmDialog.open({
      title: 'تأكيد تسجيل الخروج',
      message: 'هل أنت متأكد من رغبتك في إنهاء الجلسة الحالية وتسجيل الخروج من لوحة التحكم؟',
      confirmText: 'تسجيل الخروج',
      cancelText: 'إلغاء',
      variant: 'danger',
      icon: 'bi-box-arrow-right',
    });

    if (confirmed) {
      this.auth.logout();
    }
  }
}
