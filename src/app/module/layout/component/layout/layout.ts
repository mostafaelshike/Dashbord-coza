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
  private toggleSubscription?: Subscription;

  @ViewChild('sideNav') sideNav?: Navside;

  constructor(private sidebarToggle: SidebarToggleService) {}

  ngOnInit(): void {
    this.toggleSubscription = this.sidebarToggle.toggle$.subscribe(() => {
      this.toggleSidebarFromHeader();
    });
  }

  ngOnDestroy(): void {
    this.toggleSubscription?.unsubscribe();
  }

  get headerRight(): string {
    return this.isSideNavOpen ? '240px' : '80px';
  }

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