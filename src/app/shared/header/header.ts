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
  @Input() showBackBtn: boolean = false; // اختيارى (افتراضياً لا يظهر)

  constructor(private location: Location) {}

  goBack(): void {
    this.location.back();
  }
}