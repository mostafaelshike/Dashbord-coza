import {
  Component,
  OnInit,
  HostListener,
  Input,
  Output,
  EventEmitter
} from '@angular/core';

import { Router } from '@angular/router';
import { NAVBAR_DATA, NavItem } from '../../../../shared/nav-data';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-navside',
  standalone: false,
  templateUrl: './navside.html',
  styleUrl: './navside.css',
})
export class Navside implements OnInit {

  isCollapsed = false;

  @Input() mobileOpen = false;
  @Input() desktopHidden = false;

  navbarData: NavItem[] = NAVBAR_DATA;

  showLogoutDialog = false;

  @Output() onToggleSideNav = new EventEmitter<boolean>();

  constructor(
    private router: Router,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.checkScreenSize();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    if (window.innerWidth <= 767) {
      this.isCollapsed = false;
      this.navbarData.forEach(item => {
        item.isOpen = false;
      });
    } else if (window.innerWidth <= 1024) {
      this.isCollapsed = true;

      this.navbarData.forEach(item => {
        item.isOpen = false;
      });
    } else {
      this.isCollapsed = false;
    }

    this.emitNavState();
  }

  closeMobileSidebar(): void {
    if (window.innerWidth <= 767) {
      this.onToggleSideNav.emit(!this.isCollapsed);
    }
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;

    if (this.isCollapsed) {
      this.navbarData.forEach(item => {
        item.isOpen = false;
      });
    }

    this.emitNavState();
  }

  showDesktopSidebar(): void {
    this.desktopHidden = false;
    this.isCollapsed = false;
    this.navbarData.forEach(item => item.isOpen = false);
    this.emitNavState();
  }

  handleItemClick(item: NavItem): void {

    if (this.isCollapsed) {
      this.isCollapsed = false;
      this.emitNavState();
    }

    if (item.children && item.children.length > 0) {

      item.isOpen = !item.isOpen;

      this.navbarData.forEach(navItem => {
        if (navItem !== item && navItem.children) {
          navItem.isOpen = false;
        }
      });

      if (item.isOpen) {
        this.router.navigateByUrl(item.children[0].path);
      }

    }

    this.closeMobileSidebar();
  }

  isParentActive(item: NavItem): boolean {

    if (!item.children) {
      return false;
    }

    return item.children.some(child =>
      this.router.url.startsWith(child.path)
    );
  }

  private emitNavState(): void {
    this.onToggleSideNav.emit(!this.isCollapsed);
  }

  openLogoutDialog(): void {
    this.showLogoutDialog = true;
  }

  closeLogoutDialog(): void {
    this.showLogoutDialog = false;
  }

  confirmLogout(): void {
    this.showLogoutDialog = false;
    this.auth.logout();
  }
}