import { Component } from '@angular/core';

@Component({
  selector: 'app-users',
  standalone: false,
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users {
  // بيانات تجريبية للمستخدمين متوافقة تماماً مع الـ Schema
  usersList = [
    {
      id: '65f1a2b3c4d5e6f7a8b9d001',
      name: 'عمر فاروق الشمري',
      email: 'omar.shammary@gmail.com',
      phone: '+964 770 123 4567',
      role: 'admin',
      roleClass: 'role-admin',
      addressesCount: 2,
      primaryCity: 'بغداد',
      createdAt: '2024-10-15'
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9d002',
      name: 'سارة عبد الرحمن الكعبي',
      email: 'sara.alkaabi@outlook.com',
      phone: '+964 780 987 6543',
      role: 'user',
      roleClass: 'role-user',
      addressesCount: 1,
      primaryCity: 'أربيل',
      createdAt: '2024-10-18'
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9d003',
      name: 'حيدر جاسم الموسوي',
      email: 'haider.almousawi@yahoo.com',
      phone: '+964 750 334 1122',
      role: 'user',
      roleClass: 'role-user',
      addressesCount: 3,
      primaryCity: 'البصرة',
      createdAt: '2024-10-20'
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9d004',
      name: 'مروة حسن الدليمي',
      email: 'marwa.dulaimi@gmail.com',
      phone: '+964 771 889 0011',
      role: 'user',
      roleClass: 'role-user',
      addressesCount: 1,
      primaryCity: 'بغداد',
      createdAt: '2024-10-22'
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9d005',
      name: 'أحمد رعد السعدي',
      email: 'ahmed.raad92@gmail.com',
      phone: '+964 782 555 4433',
      role: 'user',
      roleClass: 'role-user',
      addressesCount: 2,
      primaryCity: 'النجف الأشرف',
      createdAt: '2024-10-23'
    }
  ];
}