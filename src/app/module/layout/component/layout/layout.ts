import { Component, HostListener } from '@angular/core';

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