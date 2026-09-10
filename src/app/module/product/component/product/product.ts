import { Component } from '@angular/core';

@Component({
  selector: 'app-product',
  standalone: false,
  templateUrl: './product.html',
  styleUrl: './product.css',
})
export class Product {
  isModalOpen = false;
  searchTerm = '';
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];

  productForm = {
    title: '',
    description: '',
    price: 0,
    category: 'category-1',
    brand: 'brand-1',
    stockStatus: 'متوفر — جاهز للشحن',
    isOriginal: true,
    returnPolicy: 'سياسة استبدال مرنة',
    warranty: 'ضمان زير'
  };

  categories = [
    { id: 'category-1', name: 'عطور وبخور' },
    { id: 'category-2', name: 'العناية بالبشرة' },
    { id: 'category-3', name: 'مستحضرات التجميل' }
  ];

  brands = [
    { id: 'brand-1', name: 'شانيل' },
    { id: 'brand-2', name: 'ذا أورديناري' },
    { id: 'brand-3', name: 'لاروش بوزيه' }
  ];
  // بيانات تجريبية للمنتجات متوافقة مع الـ Schema
  productsList = [
    {
      id: '65f1a2b3c4d5e6f7a8b9c001',
      title: 'عطر شانيل بلو البارفيوم الفاخر',
      description: 'عطر رجالي راقي بثبات عالي يدوم لأكثر من 24 ساعة.',
      price: 480,
      images: ['assets/img/person.png'],
      category: 'عطور وبخور',
      brand: 'Dior & Chanel',
      stockStatus: 'متوفر — جاهز للشحن',
      isOriginal: true
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9c002',
      title: 'سيرومات فيتامين سي المضادة للشيخوخة',
      description: 'سيروم مركز لتصفية البشرة وإعادة النضارة وتفتيح البقع الداكنة.',
      price: 195,
      images: ['assets/img/person.png'],
      category: 'عناية مركزة',
      brand: 'The Ordinary',
      stockStatus: 'متوفر — جاهز للشحن',
      isOriginal: true
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9c003',
      title: 'واقي شمس لاروش بوزيه خفيف الحماية',
      description: 'حماية واسعة النطاق SPF 50+ لا تترك أي أثر دهني على البشرة.',
      price: 135,
      images: ['assets/img/person.png'],
      category: 'واقيات الشمس',
      brand: 'La Roche-Posay',
      stockStatus: 'المخزون منخفض',
      isOriginal: true
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9c004',
      title: 'كريم مرطب سيرافي لحاجز البشرة',
      description: 'مرطب مكثف بالسيراميد وحمض الهيالورونيك للبشرة الجافة.',
      price: 110,
      images: ['assets/img/person.png'],
      category: 'مرطبات البشرة',
      brand: 'CeraVe',
      stockStatus: 'متوفر — جاهز للشحن',
      isOriginal: true
    },
    {
      id: '65f1a2b3c4d5e6f7a8b9c005',
      title: 'مجموعة أحمر شفاه هدى بيوتي المخملية',
      description: 'ألوان ثابتة مطفية لا تسبب جفاف الشفاه تدوم طوال اليوم.',
      price: 220,
      images: ['assets/img/person.png'],
      category: 'مستحضرات التجميل',
      brand: 'Huda Beauty',
      stockStatus: 'متوفر — جاهز للشحن',
      isOriginal: true
    }
  ];

  get filteredProducts() {
    const searchTerm = this.searchTerm.trim().toLowerCase();
    return searchTerm
      ? this.productsList.filter(product =>
          `${product.title} ${product.description} ${product.category} ${product.brand}`.toLowerCase().includes(searchTerm))
      : this.productsList;
  }

  openAddModal(): void {
    this.productForm = {
      title: '',
      description: '',
      price: 0,
      category: 'category-1',
      brand: 'brand-1',
      stockStatus: 'متوفر — جاهز للشحن',
      isOriginal: true,
      returnPolicy: 'سياسة استبدال مرنة',
      warranty: 'ضمان زير'
    };
    this.selectedFiles = [];
    this.imagePreviews = [];
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []).filter(file => file.type.startsWith('image/'));
    if (!files.length) return;

    this.selectedFiles = files;
    this.imagePreviews = [];
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => this.imagePreviews.push(reader.result as string);
      reader.readAsDataURL(file);
    });
  }

  saveProduct(): void {
    if (!this.productForm.title || !this.productForm.description || this.productForm.price < 0 || !this.selectedFiles.length) {
      alert('يرجى إدخال بيانات المنتج واختيار صورة واحدة على الأقل.');
      return;
    }

    const formData = new FormData();
    formData.append('title', this.productForm.title);
    formData.append('description', this.productForm.description);
    formData.append('price', this.productForm.price.toString());
    formData.append('category', this.productForm.category);
    formData.append('brand', this.productForm.brand);
    formData.append('stockStatus', this.productForm.stockStatus);
    formData.append('features[isOriginal]', this.productForm.isOriginal.toString());
    formData.append('features[returnPolicy]', this.productForm.returnPolicy);
    formData.append('features[warranty]', this.productForm.warranty);
    this.selectedFiles.forEach(file => formData.append('images', file));

    console.log('Creating product via API (POST api/products):', formData);
    this.productsList.unshift({
      id: `product-${Date.now()}`,
      title: this.productForm.title,
      description: this.productForm.description,
      price: this.productForm.price,
      images: [this.imagePreviews[0] ?? 'assets/img/person.png'],
      category: this.categories.find(category => category.id === this.productForm.category)?.name ?? '',
      brand: this.brands.find(brand => brand.id === this.productForm.brand)?.name ?? '',
      stockStatus: this.productForm.stockStatus,
      isOriginal: this.productForm.isOriginal
    });
    alert('تم حفظ المنتج ورفع الصور بنجاح!');
    this.closeModal();
  }
}