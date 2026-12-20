import { ChangeDetectorRef, Component, HostListener, OnInit, computed, signal } from '@angular/core';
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
  sortBy = signal<'default' | 'name' | 'productsDesc'>('default');
  isModalOpen = false;
  isEditing = false;
  editingId: string | null = null;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  saving = false;
  isLoading = signal(false);
  hasError = signal(false);
  categoryForm = { name: '' };
  sectionsList = signal<any[]>([]);
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  isDeleteModalOpen = false;
  categoryToDelete: any = null;
  isDeleting = false;

  totalProductsInSections = computed(() =>
    this.sectionsList().reduce((sum, s) => sum + Number(s.productsCount || 0), 0)
  );
  withImageCount = computed(() =>
    this.sectionsList().filter((s) => !!s.img).length
  );

  constructor(
    private categories: CategoryApi,
    private notifications: NotificationService,
    private cdr: ChangeDetectorRef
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

  onSortChange(value: string): void {
    this.sortBy.set(value as 'default' | 'name' | 'productsDesc');
    this.currentPage = 1;
  }

  load(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.categories.listAll().subscribe({
      next: (rows: any) => {
        const dataArray = Array.isArray(rows) ? rows : [];
        this.sectionsList.set(dataArray.map((row: any) => this.mapCategory(row)));
        this.totalItems = dataArray.length;
        this.currentPage = Math.min(
          this.currentPage,
          Math.max(1, Math.ceil(this.filteredSections.length / this.pageSize))
        );
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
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
    const list = this.sectionsList().filter(
      (section) => !term || `${section.title} ${section.slug} ${section.id}`.toLowerCase().includes(term)
    );

    if (this.sortBy() === 'name') {
      return [...list].sort((a, b) => String(a.title).localeCompare(String(b.title), 'ar'));
    }
    if (this.sortBy() === 'productsDesc') {
      return [...list].sort((a, b) => Number(b.productsCount || 0) - Number(a.productsCount || 0));
    }
    return list;
  }

  get pagedSections(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredSections.slice(start, start + this.pageSize);
  }

  mapCategory(row: any) {
    return {
      id: row._id || row.id,
      title: row.name,
      slug: row.name,
      desc: row.description || 'قسم رئيسي في المتجر',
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

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isDeleteModalOpen) {
      this.closeDeleteModal();
    } else if (this.isModalOpen) {
      this.closeModal();
    }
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
      this.cdr.markForCheck();
    };
    reader.onerror = () => {
      this.selectedFile = null;
      this.imagePreview = null;
      this.notifications.show('تعذر تحميل معاينة الصورة', 'error');
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  removeImagePreview(): void {
    this.selectedFile = null;
    this.imagePreview = null;
  }

  hideBrokenImage(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement) image.style.display = 'none';
  }

  saveCategory(): void {
    if (!this.categoryForm.name?.trim()) {
      this.notifications.show('يرجى كتابة اسم القسم قبل الحفظ', 'warning');
      return;
    }
    if (this.saving) return;
    if (!this.imagePreview) {
      this.notifications.show('يرجى اختيار صورة للقسم قبل الحفظ', 'warning');
      return;
    }

    this.saving = true;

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
              item.id === this.editingId ? this.mapCategory(updated.data || updated) : item
            )
          );
          this.saving = false;
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.saving = false;
          this.cdr.markForCheck();
        },
      });
    } else {
      this.categories.create(formData).subscribe({
        next: (created: any) => {
          this.sectionsList.update((list) => [this.mapCategory(created.data || created), ...list]);
          this.totalItems = this.sectionsList().length;
          this.currentPage = 1;
          this.saving = false;
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.saving = false;
          this.cdr.markForCheck();
        },
      });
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
    const categoryId = this.categoryToDelete.id;

    this.categories.delete(categoryId).subscribe({
      next: () => {
        this.sectionsList.update((list) => list.filter((item) => item.id !== categoryId));
        this.totalItems = this.sectionsList().length;
        this.currentPage = Math.min(
          this.currentPage,
          Math.max(1, Math.ceil(this.filteredSections.length / this.pageSize))
        );
        this.isDeleting = false;
        this.closeDeleteModal();
        this.cdr.markForCheck();
      },
      error: () => {
        this.isDeleting = false;
        this.cdr.markForCheck();
      },
    });
  }
}
