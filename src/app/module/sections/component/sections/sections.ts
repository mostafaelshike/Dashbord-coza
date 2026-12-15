import { Component, OnInit, signal } from '@angular/core';
import { CategoryApi } from '../../../../core/services/catalog-api';
import { NotificationService } from '../../../../core/services/notifaction';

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
  isEditing = false;
  editingId: string | null = null;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  saving = false;
  isLoading = signal(false);
  categoryForm = { name: '' };
  sectionsList = signal<any[]>([]);
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  isDeleteModalOpen = false;
  categoryToDelete: any = null;
  isDeleting = false;

  constructor(
    private categories: CategoryApi,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.currentPage = 1;
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.currentPage = 1;
  }

  load(): void {
    this.isLoading.set(true);
    const startTime = Date.now();

    this.categories.listAll().subscribe({
      next: (rows: any) => {
        const dataArray = Array.isArray(rows) ? rows : [];
        this.sectionsList.set(dataArray.map((row: any) => this.mapCategory(row)));
        this.totalItems = dataArray.length;
        this.currentPage = Math.min(this.currentPage, Math.max(1, Math.ceil(this.filteredSections.length / this.pageSize)));
        this.ensureMinLoadingTime(startTime);
      },
      error: () => {
        this.ensureMinLoadingTime(startTime);
      },
    });
  }

  changePage(page: number): void {
    this.currentPage = page;
  }

  changePageSize(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
  }

  get filteredSections(): any[] {
    const term = this.searchTerm().trim().toLowerCase();
    return this.sectionsList().filter((section) =>
      !term || `${section.title} ${section.slug} ${section.id}`.toLowerCase().includes(term)
    );
  }

  get pagedSections(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredSections.slice(start, start + this.pageSize);
  }

  private ensureMinLoadingTime(startTime: number, minTime = 2000): void {
    const elapsed = Date.now() - startTime;
    if (elapsed < minTime) {
      setTimeout(() => this.isLoading.set(false), minTime - elapsed);
    } else {
      this.isLoading.set(false);
    }
  }

  mapCategory(row: any) {
    return {
      id: row._id || row.id,
      title: row.name,
      slug: row.name,
      desc: row.description || 'قسم في المتجر',
      productsCount: row.productsCount || 0,
      status: 'نشط',
      img: row.image,
    };
  }

  toggleView(viewType: 'grid' | 'table'): void {
    this.isTableView = viewType === 'table';
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.categoryForm = { name: '' };
    this.selectedFile = null;
    this.imagePreview = null;
    this.isModalOpen = true;
  }

  openEditModal(item: any): void {
    this.isEditing = true;
    this.editingId = item.id;
    this.categoryForm = { name: item.title };
    this.selectedFile = null;
    this.imagePreview = item.img;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      input.value = '';
      return;
    }

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = typeof reader.result === 'string' ? reader.result : null;
    };
    reader.onerror = () => {
      this.selectedFile = null;
      this.imagePreview = null;
      this.notifications.show('تعذر تحميل معاينة الصورة', 'error');
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  removeImagePreview(): void {
    this.selectedFile = null;
    this.imagePreview = null;
  }

  saveCategory(): void {
    if (!this.categoryForm.name?.trim() || this.saving) return;
    if (!this.imagePreview) {
      this.notifications.show('يرجى اختيار صورة للقسم قبل الحفظ', 'warning');
      return;
    }

    this.saving = true;
    const startTime = Date.now();

    const formData = new FormData();
    formData.append('name', this.categoryForm.name.trim());
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    if (this.isEditing && this.editingId) {
      this.categories.update(this.editingId, formData).subscribe({
        next: (updated: any) => {
          this.sectionsList.update((list) =>
            list.map((item) =>
              item.id === this.editingId
                ? this.mapCategory(updated.data || updated)
                : item
            )
          );
          this.finishSaving(startTime);
        },
        error: () => {
          this.saving = false;
        },
      });
    } else {
      this.categories.create(formData).subscribe({
        next: (created: any) => {
          this.sectionsList.update((list) => [this.mapCategory(created.data || created), ...list]);
          this.totalItems = this.sectionsList().length;
          this.currentPage = 1;
          this.finishSaving(startTime);
        },
        error: () => {
          this.saving = false;
        },
      });
    }
  }

  private finishSaving(startTime: number): void {
    const elapsed = Date.now() - startTime;
    const minTime = 800;

    const closeAndShowLoading = () => {
      this.saving = false;
      this.closeModal();

      this.isLoading.set(true);

      setTimeout(() => {
        this.isLoading.set(false);
      }, 1400);
    };

    if (elapsed < minTime) {
      setTimeout(closeAndShowLoading, minTime - elapsed);
    } else {
      closeAndShowLoading();
    }
  }

  deleteCategory(category: any): void {
    this.categoryToDelete = category;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.categoryToDelete = null;
  }

  confirmDelete(): void {
    if (!this.categoryToDelete?.id || this.isDeleting) return;

    this.isDeleting = true;
    const startTime = Date.now();
    const categoryId = this.categoryToDelete.id;

    this.categories.delete(categoryId).subscribe({
      next: () => {
        this.sectionsList.update((list) =>
          list.filter((item) => item.id !== categoryId)
        );
        this.totalItems = Math.max(0, this.totalItems - 1);
        if (this.sectionsList().length === 0 && this.currentPage > 1) {
          this.currentPage -= 1;
        }
        this.currentPage = Math.min(this.currentPage, Math.max(1, Math.ceil(this.filteredSections.length / this.pageSize)));
        this.finishDeleting(startTime);
      },
      error: () => {
        this.isDeleting = false;
      },
    });
  }

  private finishDeleting(startTime: number): void {
    const elapsed = Date.now() - startTime;
    const minTime = 800;

    const closeAndShowLoading = () => {
      this.isDeleting = false;
      this.closeDeleteModal();

      this.isLoading.set(true);

      setTimeout(() => {
        this.isLoading.set(false);
      }, 1400);
    };

    if (elapsed < minTime) {
      setTimeout(closeAndShowLoading, minTime - elapsed);
    } else {
      closeAndShowLoading();
    }
  }

}