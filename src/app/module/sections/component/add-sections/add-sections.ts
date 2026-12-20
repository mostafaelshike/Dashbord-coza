import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CategoryApi } from '../../../../core/services/catalog-api';
import { NotificationService } from '../../../../core/services/notifaction';

@Component({
  selector: 'app-add-sections',
  standalone: false,
  templateUrl: './add-sections.html',
  styleUrl: './add-sections.css',
})
export class AddSections {
  categoryForm = {
    name: '',
  };

  selectedFile: File | null = null;
  imagePreview: string | null = null;
  saving = false;

  constructor(
    private router: Router,
    private categoriesApi: CategoryApi,
    private notifications: NotificationService
  ) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => (this.imagePreview = reader.result as string);
    reader.readAsDataURL(file);
  }

  saveCategory(): void {
    if (this.saving) return;
    if (!this.categoryForm.name.trim() || !this.selectedFile) {
      this.notifications.show('يرجى كتابة اسم القسم واختيار صورة.', 'warning');
      return;
    }

    this.saving = true;
    const formData = new FormData();
    formData.append('name', this.categoryForm.name.trim());
    formData.append('image', this.selectedFile);

    this.categoriesApi.create(formData).subscribe({
      next: () => {
        this.saving = false;
        this.notifications.success('تم حفظ القسم بنجاح!');
        this.router.navigate(['/dashboard/sections']);
      },
      error: () => {
        this.saving = false;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/dashboard/sections']);
  }
}
