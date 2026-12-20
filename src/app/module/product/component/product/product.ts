import { ChangeDetectorRef, Component, HostListener, OnInit, computed, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { BrandApi, CategoryApi, ProductApi } from '../../../../core/services/catalog-api';
import { NotificationService } from '../../../../core/services/notifaction';

interface ProductImagePreview {
  src: string;
  file?: File;
}

@Component({
  selector: 'app-product',
  standalone: false,
  templateUrl: './product.html',
  styleUrl: './product.css',
})
export class Product implements OnInit {
  isModalOpen = false;
  isDeleteModalOpen = false;
  selectedProduct: any = null;
  isEditMode = false;
  isLoading = signal(false);
  hasError = signal(false);
  saving = false;

  searchTerm = signal('');
  filterSort = signal<'newest' | 'oldest' | 'priceDesc' | 'priceAsc'>('newest');
  selectedCategory = signal('all');
  selectedBrand = signal('all');
  stockFilter = signal('all');

  imagePreviews: ProductImagePreview[] = [];
  editingId: string | null = null;
  productToDelete: any = null;

  productForm = {
    title: '',
    description: '',
    price: 0,
    category: '',
    brand: '',
    stockStatus: 'متوفر — جاهز للشحن',
    isOriginal: true,
    returnPolicy: 'سياسة استبدال مرنة',
    warranty: 'ضمان زير',
  };

  categories: any[] = [];
  brands: any[] = [];
  productsList = signal<any[]>([]);
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  inStockCount = computed(() =>
    this.productsList().filter((p) => p.stockStatus?.includes('متوفر') && !p.stockStatus?.includes('غير')).length
  );
  lowOrOutStockCount = computed(() =>
    this.productsList().filter((p) => p.stockStatus?.includes('منخفض') || p.stockStatus?.includes('غير')).length
  );
  originalCount = computed(() => this.productsList().filter((p) => p.isOriginal).length);

  filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategory();
    const brand = this.selectedBrand();
    const stock = this.stockFilter();

    const products = this.productsList().filter((product) => {
      const matchesTerm =
        !term ||
        `${product.title} ${product.description} ${product.category} ${product.brand}`
          .toLowerCase()
          .includes(term);
      const matchesCat = cat === 'all' || product.categoryId === cat || product.category === cat;
      const matchesBrand = brand === 'all' || product.brandId === brand || product.brand === brand;
      const matchesStock = stock === 'all' || product.stockStatus === stock;
      return matchesTerm && matchesCat && matchesBrand && matchesStock;
    });

    return products.sort((a, b) => {
      if (this.filterSort() === 'priceDesc') return Number(b.price || 0) - Number(a.price || 0);
      if (this.filterSort() === 'priceAsc') return Number(a.price || 0) - Number(b.price || 0);
      const dateA = new Date(a.createdAt ?? 0).getTime();
      const dateB = new Date(b.createdAt ?? 0).getTime();
      return this.filterSort() === 'newest' ? dateB - dateA : dateA - dateB;
    });
  });

  get pagedProducts(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  }

  constructor(
    private products: ProductApi,
    private categoriesApi: CategoryApi,
    private brandsApi: BrandApi,
    private notifications: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    forkJoin({
      products: this.products.listAll(),
      categories: this.categoriesApi.listAll(),
      brands: this.brandsApi.listAll(),
    }).subscribe({
      next: ({ products, categories, brands }) => {
        this.productsList.set(products.map((p: any) => this.mapProduct(p)));
        this.totalItems = products.length;
        this.currentPage = Math.min(
          this.currentPage,
          Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize))
        );
        this.categories = categories;
        this.brands = brands;

        if (!this.productForm.category && this.categories[0]) {
          this.productForm.category = this.categories[0]._id || this.categories[0].id;
        }
        if (!this.productForm.brand && this.brands[0]) {
          this.productForm.brand = this.brands[0]._id || this.brands[0].id;
        }

        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  loadProductsServerSide(page = this.currentPage): void {
    this.currentPage = page;
    this.isLoading.set(true);
    this.hasError.set(false);
    this.products.listAll().subscribe({
      next: (products) => {
        this.productsList.set(products.map((p: any) => this.mapProduct(p)));
        this.totalItems = products.length;
        this.currentPage = Math.min(
          this.currentPage,
          Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize))
        );
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  private mapProduct(product: any): any {
    return {
      ...product,
      id: product._id || product.id,
      category: product.category?.name ?? product.category,
      categoryId: product.category?._id ?? product.category,
      brand: product.brand?.name ?? product.brand,
      brandId: product.brand?._id ?? product.brand,
      isOriginal: product.features?.isOriginal ?? product.isOriginal ?? false,
      images: product.images || [],
      stockStatus: product.stockStatus || 'متوفر — جاهز للشحن',
    };
  }

  stockBadgeClass(status: string): string {
    if (status?.includes('غير')) return 'ds-badge--danger';
    if (status?.includes('منخفض')) return 'ds-badge--warning';
    return 'ds-badge--success';
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.currentPage = 1;
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.currentPage = 1;
  }

  clearAllFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('all');
    this.selectedBrand.set('all');
    this.stockFilter.set('all');
    this.filterSort.set('newest');
    this.currentPage = 1;
  }

  onCategoryFilterChange(value: string): void {
    this.selectedCategory.set(value);
    this.currentPage = 1;
  }

  onBrandFilterChange(value: string): void {
    this.selectedBrand.set(value);
    this.currentPage = 1;
  }

  onStockFilterChange(value: string): void {
    this.stockFilter.set(value);
    this.currentPage = 1;
  }

  onSortChange(value: string): void {
    this.filterSort.set(value as 'newest' | 'oldest' | 'priceDesc' | 'priceAsc');
    this.currentPage = 1;
  }

  changePage(page: number): void {
    this.currentPage = page;
  }

  changePageSize(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.editingId = null;
    this.productForm = {
      title: '',
      description: '',
      price: 0,
      category: this.categories[0]?._id || this.categories[0]?.id || '',
      brand: this.brands[0]?._id || this.brands[0]?.id || '',
      stockStatus: 'متوفر — جاهز للشحن',
      isOriginal: true,
      returnPolicy: 'سياسة استبدال مرنة',
      warranty: 'ضمان زير',
    };
    this.imagePreviews = [];
    this.isModalOpen = true;
  }

  openEditModal(item: any): void {
    this.isEditMode = true;
    this.editingId = item.id;
    this.productForm = {
      title: item.title || '',
      description: item.description || '',
      price: item.price || 0,
      category: item.categoryId || item.category || '',
      brand: item.brandId || item.brand || '',
      stockStatus: item.stockStatus || 'متوفر — جاهز للشحن',
      isOriginal: !!item.isOriginal,
      returnPolicy: item.features?.returnPolicy || item.returnPolicy || 'سياسة استبدال مرنة',
      warranty: item.features?.warranty || item.warranty || 'ضمان زير',
    };
    this.imagePreviews = Array.isArray(item.images)
      ? item.images
          .filter((image: unknown): image is string => typeof image === 'string' && image.length > 0)
          .map((src: string) => ({ src }))
      : [];
    this.isModalOpen = true;
  }

  openDetailsModal(item: any): void {
    this.selectedProduct = item;
    document.body.style.overflow = 'hidden';
  }

  closeDetailsModal(): void {
    this.selectedProduct = null;
    document.body.style.removeProperty('overflow');
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isDeleteModalOpen) {
      this.closeDeleteModal();
    } else if (this.selectedProduct) {
      this.closeDetailsModal();
    } else if (this.isModalOpen) {
      this.closeModal();
    }
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;

    const newPreviews = files.map((file) => ({ src: '', file }));
    this.imagePreviews = [...this.imagePreviews, ...newPreviews];

    newPreviews.forEach((preview) => {
      const file = preview.file;
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        preview.src = typeof reader.result === 'string' ? reader.result : '';
        this.imagePreviews = [...this.imagePreviews];
        this.cdr.markForCheck();
      };
      reader.onerror = () => {
        this.imagePreviews = this.imagePreviews.filter((image) => image !== preview);
        this.notifications.show('تعذر تحميل معاينة الصورة', 'error');
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  removeImage(index: number): void {
    this.imagePreviews = this.imagePreviews.filter((_, imageIndex) => imageIndex !== index);
  }

  hideBrokenImage(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement) image.style.display = 'none';
  }

  private selectedImageFiles(): File[] {
    return this.imagePreviews.flatMap((preview) => (preview.file ? [preview.file] : []));
  }

  private retainedImageUrls(): string[] {
    return this.imagePreviews.filter((preview) => !preview.file).map((preview) => preview.src);
  }

  saveProduct(): void {
    if (this.saving) return;

    const title = (this.productForm.title || '').trim();
    const description = (this.productForm.description || '').trim();
    const price = Number(this.productForm.price);

    if (!title || title.length < 2) {
      this.notifications.show('اسم المنتج مطلوب ويجب أن يكون حرفين على الأقل', 'warning');
      return;
    }

    if (!description || description.length < 5) {
      this.notifications.show('وصف المنتج مطلوب ويجب أن يكون 5 أحرف على الأقل', 'warning');
      return;
    }

    if (isNaN(price) || price < 0) {
      this.notifications.show('السعر يجب أن يكون رقماً موجباً', 'warning');
      return;
    }

    if (!this.productForm.category) {
      this.notifications.show('يرجى اختيار قسم للمنتج', 'warning');
      return;
    }

    if (!this.productForm.brand) {
      this.notifications.show('يرجى اختيار ماركة للمنتج', 'warning');
      return;
    }

    if (!this.imagePreviews.length) {
      this.notifications.show('يرجى الاحتفاظ بصورة واحدة على الأقل للمنتج', 'warning');
      return;
    }

    this.saving = true;

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('price', String(price));
    formData.append('category', this.productForm.category);
    formData.append('brand', this.productForm.brand);
    formData.append('stockStatus', this.productForm.stockStatus);
    formData.append('features[isOriginal]', String(this.productForm.isOriginal));
    formData.append('features[returnPolicy]', this.productForm.returnPolicy);
    formData.append('features[warranty]', this.productForm.warranty);
    this.selectedImageFiles().forEach((file) => formData.append('images', file));

    if (this.isEditMode && this.editingId) {
      formData.append('retainedImages', JSON.stringify(this.retainedImageUrls()));
      this.products.update(this.editingId, formData).subscribe({
        next: () => {
          this.saving = false;
          this.closeModal();
          this.loadProductsServerSide();
        },
        error: () => {
          this.saving = false;
          this.cdr.markForCheck();
        },
      });
    } else {
      this.products.create(formData).subscribe({
        next: () => {
          this.saving = false;
          this.closeModal();
          this.loadProductsServerSide();
        },
        error: () => {
          this.saving = false;
          this.cdr.markForCheck();
        },
      });
    }
  }

  openDeleteModal(item: any): void {
    this.productToDelete = item;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.productToDelete = null;
  }

  confirmDelete(): void {
    if (!this.productToDelete || this.saving) return;

    this.saving = true;
    const id = this.productToDelete.id;

    this.products.delete(id).subscribe({
      next: () => {
        this.saving = false;
        this.closeDeleteModal();
        if (this.productsList().length === 1 && this.currentPage > 1) {
          this.currentPage -= 1;
        }
        this.loadProductsServerSide();
      },
      error: () => {
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }
}
