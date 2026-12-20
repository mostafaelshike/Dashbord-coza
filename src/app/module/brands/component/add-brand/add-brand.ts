import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BrandApi } from '../../../../core/services/catalog-api';
import { NotificationService } from '../../../../core/services/notifaction';

@Component({
  selector: 'app-add-brand',
  standalone: false,
  templateUrl: './add-brand.html',
  styleUrl: './add-brand.css',
})
export class AddBrand implements OnInit {
  isEditMode = false;
  saving = false;

  brandForm = {
    name: '',
    productsCount: 0,
  };

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  constructor(
    private brandsApi: BrandApi,
    private router: Router,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {}

  saveBrand(): void {
    if (this.saving) return;
    if (!this.brandForm.name?.trim() || !this.selectedFile) {
      this.notifications.show('يرجى إدخال اسم الماركة واختيار ملف الصورة من جهازك.', 'warning');
      return;
    }

    this.saving = true;
    const formData = new FormData();
    formData.append('name', this.brandForm.name.trim());
    formData.append('productsCount', String(this.brandForm.productsCount || 0));
    formData.append('image', this.selectedFile);

    this.brandsApi.create(formData).subscribe({
      next: () => {
        this.saving = false;
        this.notifications.success('تم إضافة الماركة الجديدة بنجاح!');
        this.router.navigate(['/dashboard/brands']);
      },
      error: () => {
        this.saving = false;
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => (this.imagePreview = reader.result as string);
    reader.readAsDataURL(file);
  }

  cancel(): void {
    this.router.navigate(['/dashboard/brands']);
  }
}
