import { Component, HostListener, ViewChild } from '@angular/core';
import { Navside } from '../../../navside/component/navside/navside';

@Component({
  selector: 'app-layout',
  standalone: false,
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  isSideNavOpen: boolean = true;
  isLogoutDialogOpen: boolean = false;
  mobileSidebarOpen = false;

  @ViewChild('sideNav') sideNav?: Navside;

  get headerRight(): string {
    return this.isSideNavOpen ? '240px' : '80px';
  }

  @HostListener('window:dashboard-sidebar-toggle')
  toggleSidebarFromHeader(): void {
    if (window.innerWidth <= 767) {
      this.toggleMobileSidebar();
      return;
    }

    this.sideNav?.toggleSidebar();
  }

  onToggleSideNav(isOpen: boolean): void {
    this.isSideNavOpen = isOpen;
    if (window.innerWidth <= 767) {
      this.mobileSidebarOpen = false;
    }
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen = false;
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 767) {
      this.mobileSidebarOpen = false;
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