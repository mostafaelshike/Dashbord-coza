import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '../../../../core/services/notifaction';

@Component({
  selector: 'app-add-sections',
  standalone: false,
  templateUrl: './add-sections.html',
  styleUrl: './add-sections.css',
})
export class AddSections {
  categoryForm = {
    name: ''
  };

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  constructor(private router: Router, private notifications: NotificationService) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => this.imagePreview = reader.result as string;
    reader.readAsDataURL(file);
  }

  saveCategory(): void {
    if (!this.categoryForm.name.trim() || !this.selectedFile) {
      this.notifications.show('يرجى كتابة اسم القسم واختيار صورة.', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.categoryForm.name.trim());
    formData.append('image', this.selectedFile);

    this.notifications.show('تم حفظ القسم بنجاح!', 'success');
    this.router.navigate(['/dashboard/sections']);
  }

  cancel(): void {
    this.router.navigate(['/dashboard/sections']);
  }
}