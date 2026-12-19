import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Location } from '@angular/common';
import { SidebarToggleService } from '../sidebar-toggle.service';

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

  constructor(private location: Location, private sidebarToggle: SidebarToggleService) {}

  toggleSidebar(): void {
    this.sidebarToggle.toggle();
  }

  goBack(): void {
    this.location.back();
  }
}