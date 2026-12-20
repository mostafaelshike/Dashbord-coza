import { Component, OnInit, signal } from '@angular/core';
import { AuthService } from '../../../../core/services/auth';
import { NotificationService } from '../../../../core/services/notifaction';

@Component({
  selector: 'app-sting',
  standalone: false,
  templateUrl: './sting.html',
  styleUrl: './sting.css',
})
export class Sting implements OnInit {
  activeTab: 'general' | 'profile' | 'security' | 'notifications' = 'general';
  saving = signal(false);

  showCurrentPass = false;
  showNewPass = false;
  showConfirmPass = false;

  profileData = {
    name: 'مدير النظام',
    email: 'admin@zeer-store.com',
    phone: '+964 770 000 0000',
    role: 'admin',
  };

  securityForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  settingsData = {
    storeName: 'متجر زُبين للتجارة الإلكترونية',
    storeEmail: 'admin@zeer-store.com',
    storePhone: '+964 770 000 0000',
    currency: 'د.ع (دينار عراقي)',
    taxRate: '15%',
    maintenanceMode: false,
    orderNotifications: true,
    emailAlerts: true,
    smsNotifications: false,
  };

  constructor(
    private notifications: NotificationService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const currentUser = this.auth.getCurrentUser();
    if (currentUser) {
      this.profileData = {
        name: currentUser.name || this.profileData.name,
        email: currentUser.email || this.profileData.email,
        phone: currentUser.phone || this.profileData.phone,
        role: currentUser.role || 'admin',
      };
    }
  }

  switchTab(tab: 'general' | 'profile' | 'security' | 'notifications'): void {
    this.activeTab = tab;
  }

  saveSettings(): void {
    if (this.activeTab === 'security') {
      if (!this.securityForm.currentPassword || !this.securityForm.newPassword) {
        this.notifications.warning('يرجى إدخال كلمة المرور الحالية والجديدة');
        return;
      }
      if (this.securityForm.newPassword.length < 6) {
        this.notifications.warning('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل');
        return;
      }
      if (this.securityForm.newPassword !== this.securityForm.confirmPassword) {
        this.notifications.error('كلمتا المرور غير متطابقتين');
        return;
      }
    }

    this.saving.set(true);
    setTimeout(() => {
      this.saving.set(false);
      if (this.activeTab === 'security') {
        this.securityForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
      }
      this.notifications.success('تم حفظ التعديلات بنجاح!');
    }, 350);
  }
}
