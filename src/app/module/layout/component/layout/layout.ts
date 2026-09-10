import { Component } from '@angular/core';

@Component({
  selector: 'app-layout',
  standalone: false,
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  isSideNavOpen: boolean = true;
  isLogoutDialogOpen: boolean = false;

  onToggleSideNav(isOpen: boolean): void {
    this.isSideNavOpen = isOpen;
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