import { Component, OnInit, HostListener, Output, EventEmitter } from '@angular/core';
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
  navbarData: NavItem[] = NAVBAR_DATA;
showLogoutDialog: boolean = false;
  @Output() onToggleSideNav = new EventEmitter<boolean>();

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit(): void {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    if (window.innerWidth <= 1024) {
      this.isCollapsed = true;
      this.navbarData.forEach(item => item.isOpen = false);
    } else {
      this.isCollapsed = false;
    }
    this.emitNavState();
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    if (this.isCollapsed) {
      this.navbarData.forEach(item => item.isOpen = false);
    }
    this.emitNavState();
  }

  handleItemClick(item: NavItem): void {
    if (this.isCollapsed) {
      this.isCollapsed = false;
      this.emitNavState();
    }
    item.isOpen = !item.isOpen;

    if (item.children && item.children.length > 0) {
      this.router.navigateByUrl(item.children[0].path);
    }
  }

  isParentActive(item: NavItem): boolean {
    if (!item.children) return false;
    return item.children.some(child => this.router.url.startsWith(child.path));
  }

  private emitNavState(): void {
    this.onToggleSideNav.emit(!this.isCollapsed);
  }
  openLogoutDialog(): void {
    this.showLogoutDialog = true;
  }

  // إغلاق الديلوج
  closeLogoutDialog(): void {
    this.showLogoutDialog = false;
  }

  // تأكيد تسجيل الخروج
  confirmLogout(): void {
    this.showLogoutDialog = false;
    this.auth.logout(); 
  }
}