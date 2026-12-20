import { Component, HostListener, OnDestroy, OnInit, ViewChild, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { Navside } from '../../../navside/component/navside/navside';
import { SidebarToggleService } from '../../../../shared/sidebar-toggle.service';

@Component({
  selector: 'app-layout',
  standalone: false,
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout implements OnInit, OnDestroy {
  isSideNavOpen = true;
  mobileSidebarOpen = false;
  desktopHidden = false;
  viewportWidth = signal(typeof window !== 'undefined' ? window.innerWidth : 1280);

  private toggleSubscription?: Subscription;
  private readonly sidebarWindowToggleHandler = () => this.toggleSidebarFromHeader();

  @ViewChild('sideNav') sideNav?: Navside;

  constructor(private sidebarToggle: SidebarToggleService) {}

  ngOnInit(): void {
    this.syncViewportState();
    this.toggleSubscription = this.sidebarToggle.toggle$.subscribe(() => {
      this.toggleSidebarFromHeader();
    });
    window.addEventListener('dashboard-sidebar-toggle', this.sidebarWindowToggleHandler);
  }

  ngOnDestroy(): void {
    this.toggleSubscription?.unsubscribe();
    window.removeEventListener('dashboard-sidebar-toggle', this.sidebarWindowToggleHandler);
  }

  get isMobile(): boolean {
    return this.viewportWidth() <= 767;
  }

  get headerRight(): string {
    if (this.isMobile) return '0px';
    if (this.desktopHidden) return '0px';
    return this.isSideNavOpen ? '260px' : '80px';
  }

  private syncViewportState(): void {
    const width = window.innerWidth;
    this.viewportWidth.set(width);

    if (width <= 767) {
      this.desktopHidden = false;
      this.isSideNavOpen = false;
      this.sidebarToggle.setVisible(this.mobileSidebarOpen);
    } else if (width <= 1024) {
      this.mobileSidebarOpen = false;
      this.desktopHidden = false;
      this.isSideNavOpen = false;
      this.sidebarToggle.setVisible(true);
    } else {
      this.mobileSidebarOpen = false;
      this.sidebarToggle.setVisible(!this.desktopHidden);
    }
  }

  toggleSidebarFromHeader(): void {
    const width = window.innerWidth;
    if (width <= 767) {
      this.desktopHidden = false;
      if (this.sideNav) {
        this.sideNav.desktopHidden = false;
      }
      this.mobileSidebarOpen = !this.mobileSidebarOpen;
      this.sidebarToggle.setVisible(this.mobileSidebarOpen);
      return;
    }

    if (this.desktopHidden) {
      this.desktopHidden = false;
      this.isSideNavOpen = width > 1024;
      this.sideNav?.showDesktopSidebar();
      this.sidebarToggle.setVisible(true);
    } else if (this.sideNav) {
      this.sideNav.toggleSidebar();
    }
  }

  onToggleSideNav(isExpanded: boolean): void {
    if (window.innerWidth <= 767) {
      if (!isExpanded) {
        this.mobileSidebarOpen = false;
        this.sidebarToggle.setVisible(false);
      }
      return;
    }

    this.isSideNavOpen = isExpanded;
    this.sidebarToggle.setVisible(!this.desktopHidden);
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen = false;
    this.sidebarToggle.setVisible(false);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.syncViewportState();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.mobileSidebarOpen) {
      this.closeMobileSidebar();
    }
  }
}
