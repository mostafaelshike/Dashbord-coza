import { ChangeDetectorRef, Component, HostListener, OnInit, signal } from '@angular/core';
import { BrandApi } from '../../../../core/services/catalog-api';
import { NotificationService } from '../../../../core/services/notifaction';

@Component({
  selector: 'app-brand',
  standalone: false,
  templateUrl: './brand.html',
  styleUrl: './brand.css',
})
export class Brand implements OnInit {
  isTableView = false;
  isModalOpen = false;
  isDeleteModalOpen = false;
  isEditMode = false;

  isLoading = signal(false);
  hasError = signal(false);
  searchTerm = signal('');
  sortBy = signal<'default' | 'name' | 'productsDesc'>('default');
  brandsList = signal<any[]>([]);
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  brandForm = { name: '', productsCount: 0 };
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  saving = false;

  selectedBrandId: string | null = null;
  brandToDelete: any = null;

  constructor(
    private brands: BrandApi,
    private notifications: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.brands.listAll().subscribe({
      next: (rows: any[]) => {
        this.setBrands(rows);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  private setBrands(response: any): void {
    const data = Array.isArray(response) ? response : [];
    this.brandsList.set(data.map((row: any) => this.mapBrand(row)));
    this.totalItems = data.length;
    this.currentPage = Math.min(
      this.currentPage,
      Math.max(1, Math.ceil(this.filteredBrands.length / this.pageSize))
    );
  }

  get filteredBrands(): any[] {
    const term = this.searchTerm().trim().toLowerCase();
    const filtered = this.brandsList().filter(
      (brand) => !term || String(brand.name ?? '').toLowerCase().includes(term)
    );

    if (this.sortBy() === 'name') {
      return [...filtered].sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    }
    if (this.sortBy() === 'productsDesc') {
      return [...filtered].sort((a, b) => Number(b.productsCount || 0) - Number(a.productsCount || 0));
    }
    return filtered;
  }

  get pagedBrands(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredBrands.slice(start, start + this.pageSize);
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

  changePage(page: number): void {
    this.currentPage = page;
  }

  changePageSize(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
  }

  mapBrand(row: any) {
    return {
      id: row._id || row.id,
      name: row.name,
      image: row.image,
      productsCount: row.productsCount || 0,
    };
  }

  toggleView(view: 'grid' | 'table'): void {
    this.isTableView = view === 'table';
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.selectedBrandId = null;
    this.brandForm = { name: '', productsCount: 0 };
    this.selectedFile = null;
    this.imagePreview = null;
    this.isModalOpen = true;
  }

  openEditModal(brand: any, event: Event): void {
    event.stopPropagation();
    this.isEditMode = true;
    this.selectedBrandId = brand.id;
    this.brandForm = { name: brand.name, productsCount: brand.productsCount };
    this.imagePreview = brand.image;
    this.selectedFile = null;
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
      this.notifications.show('تعذر تحميل معاينة الشعار', 'error');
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

  saveBrand(): void {
    if (!this.brandForm.name?.trim()) {
      this.notifications.show('يرجى إدخال اسم البراند', 'warning');
      return;
    }
    if (this.saving) return;

    if (!this.imagePreview) {
      this.notifications.show('يرجى اختيار شعار للبراند قبل الحفظ', 'warning');
      return;
    }

    this.saving = true;

    const formData = new FormData();
    formData.append('name', this.brandForm.name.trim());
    formData.append('productsCount', String(this.brandForm.productsCount || 0));
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    const request =
      this.isEditMode && this.selectedBrandId
        ? this.brands.update(this.selectedBrandId, formData)
        : this.brands.create(formData);

    request.subscribe({
      next: (result: any) => {
        const data = result?.data || result;

        if (this.isEditMode) {
          this.brandsList.update((list) =>
            list.map((b) => (b.id === this.selectedBrandId ? this.mapBrand(data) : b))
          );
        } else {
          this.brandsList.update((list) => [this.mapBrand(data), ...list]);
          this.totalItems = this.brandsList().length;
          this.currentPage = 1;
        }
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

  confirmDelete(brand: any, event: Event): void {
    event.stopPropagation();
    this.brandToDelete = brand;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.brandToDelete = null;
  }

  deleteBrand(): void {
    if (!this.brandToDelete || this.saving) return;

    this.saving = true;
    const brandId = this.brandToDelete.id;

    this.brands.delete(brandId).subscribe({
      next: () => {
        this.brandsList.update((list) => list.filter((b) => b.id !== brandId));
        this.totalItems = this.brandsList().length;
        this.currentPage = Math.min(
          this.currentPage,
          Math.max(1, Math.ceil(this.filteredBrands.length / this.pageSize))
        );
        this.saving = false;
        this.closeDeleteModal();
        this.cdr.markForCheck();
      },
      error: () => {
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }
}
