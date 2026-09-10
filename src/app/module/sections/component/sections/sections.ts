import { Component, OnInit, computed, signal } from '@angular/core';
import { CategoryApi } from '../../../../core/services/catalog-api';

@Component({
  selector: 'app-sections',
  standalone: false,
  templateUrl: './sections.html',
  styleUrl: './sections.css',
})
export class Sections implements OnInit {
  isTableView = false;
  searchTerm = signal('');
  isModalOpen = false;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  saving = false;
  categoryForm = { name: '' };
  sectionsList = signal<any[]>([]);

  filteredSections = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.sectionsList();
    if (!term) return list;
    return list.filter((section) => section.title.toLowerCase().includes(term));
  });

  constructor(private categories: CategoryApi) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.categories.list().subscribe({
      next: (rows) => this.sectionsList.set(rows.map((row) => this.mapCategory(row)))
    });
  }

  mapCategory(row: any) {
    return {
      id: row._id,
      title: row.name,
      slug: row.name,
      desc: 'قسم في المتجر',
      productsCount: 0,
      status: 'نشط',
      img: row.image
    };
  }

  toggleView(viewType: 'grid' | 'table'): void {
    this.isTableView = viewType === 'table';
  }

  openAddModal(): void {
    this.categoryForm = { name: '' };
    this.selectedFile = null;
    this.imagePreview = null;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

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
    if (!this.categoryForm.name || !this.selectedFile || this.saving) return;
    this.saving = true;
    const formData = new FormData();
    formData.append('name', this.categoryForm.name);
    formData.append('image', this.selectedFile);
    this.categories.create(formData).subscribe({
      next: (created) => {
        this.sectionsList.update((list) => [this.mapCategory(created), ...list]);
        this.saving = false;
        this.closeModal();
      },
      error: () => { this.saving = false; }
    });
  }

  deleteCategory(id: string): void {
    if (!confirm('حذف هذا القسم؟')) return;
    this.categories.delete(id).subscribe({
      next: () => this.sectionsList.update((list) => list.filter((item) => item.id !== id))
    });
  }
}
