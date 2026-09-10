import { Component } from '@angular/core';

@Component({
  selector: 'app-sting',
  standalone: false,
  templateUrl: './sting.html',
  styleUrl: './sting.css',
})
export class Sting {
  // التبويب النشط حالياً في صفحة الإعدادات
  activeTab: string = 'general';

  // نموذج بيانات الإعدادات (قابل للربط مع الـ Backend)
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
    alert('تم حفظ التعديلات بنجاح!');
  }
}