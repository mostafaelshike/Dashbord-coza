import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Location } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  @Input() pageTitle: string = '';
  @Input() showBackBtn: boolean = false;

  constructor(private location: Location) {}

  toggleSidebar(): void {
    window.dispatchEvent(new CustomEvent('dashboard-sidebar-toggle'));
  }

  goBack(): void {
    this.location.back();
  }
}