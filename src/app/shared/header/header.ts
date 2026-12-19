import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Location } from '@angular/common';
import { Subscription } from 'rxjs';
import { SidebarToggleService } from '../sidebar-toggle.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit, OnDestroy {
  @Input() pageTitle: string = '';
  @Input() showBackBtn: boolean = false;
  sidebarHidden = false;
  private sidebarSubscription?: Subscription;

  constructor(private location: Location, private sidebarToggle: SidebarToggleService) {}

  ngOnInit(): void {
    this.sidebarSubscription = this.sidebarToggle.visible$.subscribe(visible => {
      this.sidebarHidden = !visible;
    });
  }

  ngOnDestroy(): void {
    this.sidebarSubscription?.unsubscribe();
  }

  toggleSidebar(): void {
    window.dispatchEvent(new CustomEvent('dashboard-sidebar-toggle'));
  }

  goBack(): void {
    this.location.back();
  }
}