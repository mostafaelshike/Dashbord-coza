import { Component } from '@angular/core';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders {
  // الفلترة النشطة حالياً
  activeTab: string = 'all';

  // بيانات تجريبية للطلبات مطابقة للصورة
  ordersList = [
    {
      orderId: 'ZO-8942',
      date: '2024-10-24 14:32',
      customerName: 'عمر فاروق الشمري',
      phone: '+964 770 123 4567',
      email: 'omar.shammary@gmail.com',
      productsText: 'ساعة أبل ألترا 2 تيتانيوم 49 مم + 1 منتج إضافي بالطلب',
      productImg: 'assets/img/person.png',
      amount: '1,195,000 د.ع',
      shippingAddress: 'بغداد، الكرادة، شارع 62، عمارة ...',
      paymentMethod: 'الدفع عند الاستلام',
      paymentStatus: 'غير مدفوع',
      statusClass: 'unpaid'
    },
    {
      orderId: 'ZO-8941',
      date: '2024-10-24 12:15',
      customerName: 'سارة عبد الرحمن الكعبي',
      phone: '+964 780 987 6543',
      email: 'sara.alkaabi@outlook.com',
      productsText: 'عطر ليبر إنتنس من إيف سان لوران 90 مل',
      productImg: 'assets/img/person.png',
      amount: '340,000 د.ع',
      shippingAddress: 'أربيل، القرية الإنجليزية، فيلا...',
      paymentMethod: 'ماستركارد / كي كارد',
      paymentStatus: 'مدفوع بالكامل',
      statusClass: 'paid'
    },
    {
      orderId: 'ZO-8940',
      date: '2024-10-24 09:40',
      customerName: 'حيدر جاسم الموسوي',
      phone: '+964 750 334 1122',
      email: 'haider.almousawi@yahoo.com',
      productsText: 'سماعات أبل لاسلكية',
      productImg: 'assets/img/person.png',
      amount: '495,000 د.ع',
      shippingAddress: 'البصرة، حي الجزائر، قرب تقاطع...',
      paymentMethod: 'زين كاش (ZainCash)',
      paymentStatus: 'مدفوع بالكامل',
      statusClass: 'paid'
    },
    {
      orderId: 'ZO-8939',
      date: '2024-10-23 21:05',
      customerName: 'مروة حسن الدليمي',
      phone: '+964 771 889 0011',
      email: 'marwa.dulaimi@gmail.com',
      productsText: 'ماكينة قهوة ديلونجي ديديكا الفضية EC685 + 1 منتج',
      productImg: 'assets/img/person.png',
      amount: '295,000 د.ع',
      shippingAddress: 'بغداد، المنصور، شارع الأميرات، قرب...',
      paymentMethod: 'الدفع عند الاستلام',
      paymentStatus: 'تم الاستلام نقداً',
      statusClass: 'cash-rec'
    },
    {
      orderId: 'ZO-8938',
      date: '2024-10-23 18:22',
      customerName: 'أحمد رعد السعدي',
      phone: '+964 782 555 4433',
      email: 'ahmed.raad92@gmail.com',
      productsText: 'طقم لابتوب جلدي فاخر',
      productImg: 'assets/img/person.png',
      amount: '290,000 د.ع',
      shippingAddress: 'النجف الأشرف، حي الغدير، مقابل...',
      paymentMethod: 'الدفع عند الاستلام',
      paymentStatus: 'ملغي',
      statusClass: 'cancelled'
    },
    {
      orderId: 'ZO-8937',
      date: '2024-10-23 15:40',
      customerName: 'فاطمة زهير العاني',
      phone: '+964 773 112 8844',
      email: 'fatima.z.ani@hotmail.com',
      productsText: 'حقيبة لابتوب جلد طبيعي فاخرة قياس 15.6',
      productImg: 'assets/img/person.png',
      amount: '130,000 د.ع',
      shippingAddress: 'السليمانية، شارع سالم، مجمع...',
      paymentMethod: 'فيزا كارد دولية',
      paymentStatus: 'مدفوع بالكامل',
      statusClass: 'paid'
    }
  ];

  filterOrders(tab: string): void {
    this.activeTab = tab;
  }
}