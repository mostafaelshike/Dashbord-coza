import { Component } from '@angular/core';
import { Router } from '@angular/router';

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

  constructor(private router: Router) {}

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
      alert('يرجى كتابة اسم القسم واختيار صورة.');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.categoryForm.name.trim());
    formData.append('image', this.selectedFile);

    // هنا هتعمل الـ API call الحقيقي
    console.log('Creating category via API (POST api/categories):', formData);

    // مؤقتاً للتجربة
    alert('تم حفظ القسم بنجاح!');
    this.router.navigate(['/dashboard/sections']);
  }

  cancel(): void {
    this.router.navigate(['/dashboard/sections']);
  }
}