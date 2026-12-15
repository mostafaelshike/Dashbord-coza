import { Component, OnInit } from '@angular/core';
import { NotificationService } from '../../../../core/services/notifaction';

@Component({
  selector: 'app-add-brand',
  standalone: false,
  templateUrl: './add-brand.html',
  styleUrl: './add-brand.css',
})
export class AddBrand implements OnInit {

  isEditMode: boolean = false;

  brandForm = {
    name: '',
    productsCount: 0
  };

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  constructor(private notifications: NotificationService) {}

  ngOnInit(): void {




  }

  saveBrand(): void {
    if (!this.brandForm.name || !this.selectedFile) {
      this.notifications.show('يرجى إدخال اسم الماركة واختيار ملف الصورة من جهازك.', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.brandForm.name);
    formData.append('productsCount', this.brandForm.productsCount.toString());
    formData.append('image', this.selectedFile);

    if (this.isEditMode) {
      this.notifications.show('تم تحديث الماركة بنجاح!', 'success');
    } else {
      this.notifications.show('تم إضافة الماركة الجديدة بنجاح!', 'success');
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