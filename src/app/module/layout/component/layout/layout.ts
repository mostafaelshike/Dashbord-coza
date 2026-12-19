import { Component, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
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
  isSideNavOpen: boolean = true;
  isLogoutDialogOpen: boolean = false;
  mobileSidebarOpen = false;
  desktopHidden = false;
  private toggleSubscription?: Subscription;
  private readonly sidebarWindowToggleHandler = () => this.toggleSidebarFromHeader();

  @ViewChild('sideNav') sideNav?: Navside;

  constructor(private sidebarToggle: SidebarToggleService) {}

  ngOnInit(): void {
    this.sidebarToggle.setVisible(
      window.innerWidth <= 767 ? false : (window.innerWidth <= 1024 ? false : !this.desktopHidden)
    );
    if (window.innerWidth > 767 && window.innerWidth <= 1024) {
      this.desktopHidden = true;
    }
    this.toggleSubscription = this.sidebarToggle.toggle$.subscribe(() => {
      this.toggleSidebarFromHeader();
    });
    window.addEventListener('dashboard-sidebar-toggle', this.sidebarWindowToggleHandler);
  }

  ngOnDestroy(): void {
    this.toggleSubscription?.unsubscribe();
    window.removeEventListener('dashboard-sidebar-toggle', this.sidebarWindowToggleHandler);
  }

  get headerRight(): string {
    if (window.innerWidth <= 767) return '0';
    if (this.desktopHidden) return '0';
    return this.isSideNavOpen ? '240px' : '80px';
  }

  get isMobile(): boolean {
    return window.innerWidth <= 767;
  }

  toggleSidebarFromHeader(): void {
    if (window.innerWidth <= 767) {
      this.desktopHidden = false;
      if (this.sideNav) {
        this.sideNav.desktopHidden = false;
      }
      this.mobileSidebarOpen = true;
      this.sidebarToggle.setVisible(true);
      return;
    }

    if (window.innerWidth <= 1024) {
      if (this.desktopHidden) {
        this.desktopHidden = false;
        this.isSideNavOpen = true;
        this.sideNav?.showDesktopSidebar();
        this.sidebarToggle.setVisible(true);
      } else {
        this.desktopHidden = true;
        this.isSideNavOpen = false;
        this.sidebarToggle.setVisible(false);
      }
      return;
    }

    if (this.desktopHidden) {
      this.desktopHidden = false;
      this.isSideNavOpen = true;
      this.sideNav?.showDesktopSidebar();
      this.sidebarToggle.setVisible(true);
    } else {
      this.desktopHidden = true;
      this.isSideNavOpen = false;
      this.sidebarToggle.setVisible(false);
    }
  }

  onToggleSideNav(isOpen: boolean): void {
    if (window.innerWidth <= 767) {
      if (!isOpen) {
        this.mobileSidebarOpen = false;
        this.sidebarToggle.setVisible(false);
      }
      return;
    }

    this.isSideNavOpen = isOpen;
    if (window.innerWidth <= 1024) {
      this.desktopHidden = !isOpen;
      this.sidebarToggle.setVisible(isOpen);
    } else {
      this.sidebarToggle.setVisible(!this.desktopHidden);
    }
  }

  toggleMobileSidebar(): void {
    if (!this.mobileSidebarOpen) {
      this.desktopHidden = false;
      this.mobileSidebarOpen = true;
      this.sidebarToggle.setVisible(true);
      return;
    }

    this.closeMobileSidebar();
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen = false;
    this.sidebarToggle.setVisible(false);
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 767) {
      this.mobileSidebarOpen = false;
      if (window.innerWidth <= 1024) {
        this.desktopHidden = true;
        this.sidebarToggle.setVisible(false);
      } else {
        this.sidebarToggle.setVisible(!this.desktopHidden);
      }
    } else {
      this.desktopHidden = false;
      this.sidebarToggle.setVisible(this.mobileSidebarOpen);
    }
  }

  openLogoutDialog(): void {
    this.isLogoutDialogOpen = true;
  }

  closeLogoutDialog(): void {
    this.isLogoutDialogOpen = false;
  }

  confirmLogout(): void {
    this.closeLogoutDialog();
  }
}