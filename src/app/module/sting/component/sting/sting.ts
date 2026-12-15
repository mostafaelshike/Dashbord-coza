import { Component } from '@angular/core';
import { NotificationService } from '../../../../core/services/notifaction';

@Component({
  selector: 'app-sting',
  standalone: false,
  templateUrl: './sting.html',
  styleUrl: './sting.css',
})
export class Sting {
  constructor(private notifications: NotificationService) {}

  activeTab: string = 'general';

  settingsData = {
    storeName: 'متجر زير للتجارة الإلكترونية',
    storeEmail: 'admin@zeer-store.com',
    storePhone: '+964 770 000 0000',
    currency: 'د.ع (دينار عراقي)',
    taxRate: '15%',
    maintenanceMode: false,
    orderNotifications: true,
    emailAlerts: true,
    smsNotifications: false
  };

  switchTab(tab: string): void {
    this.activeTab = tab;
  }

  saveSettings(): void {
    this.notifications.show('تم حفظ التعديلات بنجاح!', 'success');
  }
}