import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-add-brand',
  standalone: false,
  templateUrl: './add-brand.html',
  styleUrl: './add-brand.css',
})
export class AddBrand implements OnInit {
  // حالة الصفحة: هل هي تعديل (Edit) أم إضافة جديدة (Add)؟
  isEditMode: boolean = false;

  // نموذج البيانات المتطابق مع الـ Mongoose Schema
  brandForm = {
    name: '',
    productsCount: 0
  };

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  ngOnInit(): void {
    // يمكن لاحقاً جلب ID من الـ Route للتحقق من وضع التعديل
    // مثال وهمي للتعديل:
    // const brandId = history.state.id;
    // if (brandId) { this.isEditMode = true; /* load data */ }
  }

  saveBrand(): void {
    if (!this.brandForm.name || !this.selectedFile) {
      alert('يرجى إدخال اسم الماركة واختيار ملف الصورة من جهازك.');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.brandForm.name);
    formData.append('productsCount', this.brandForm.productsCount.toString());
    formData.append('image', this.selectedFile);

    if (this.isEditMode) {
      console.log('Updating brand via API (PUT/PATCH):', formData);
      alert('تم تحديث الماركة بنجاح!');
    } else {
      console.log('Creating new brand via API (POST api/brands):', formData);
      alert('تم إضافة الماركة الجديدة بنجاح!');
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => this.imagePreview = reader.result as string;
    reader.readAsDataURL(file);
  }
}