import { Component, OnInit, signal, computed } from '@angular/core';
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
  isEditMode = false;
  isLoading = signal(false);
  saving = false;

  searchTerm = signal('');

  filterSort = signal<'newest' | 'oldest'>('newest');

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

  filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const products = this.productsList().filter((product) =>
      !term || `${product.title} ${product.description} ${product.category} ${product.brand}`
        .toLowerCase()
        .includes(term)
    );
    return products.sort((a, b) => {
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
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadAll();

  }

  loadAll(): void {
    this.isLoading.set(true);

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
        this.isLoading.set(false);
      },
    });
  }

  loadProductsServerSide(page = this.currentPage): void {
    this.currentPage = page;
    this.isLoading.set(true);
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
        this.isLoading.set(false);
      }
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

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.currentPage = 1;
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.currentPage = 1;
  }

  onSortChange(value: string): void {
    this.filterSort.set(value as 'newest' | 'oldest');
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

  closeModal(): void {
    this.isModalOpen = false;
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
      };
      reader.onerror = () => {
        this.imagePreviews = this.imagePreviews.filter((image) => image !== preview);
        this.notifications.show('تعذر تحميل معاينة الصورة', 'error');
      };
      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  removeImage(index: number): void {
    this.imagePreviews = this.imagePreviews.filter((_, imageIndex) => imageIndex !== index);
  }

  private selectedImageFiles(): File[] {
    return this.imagePreviews.flatMap((preview) => preview.file ? [preview.file] : []);
  }

  private retainedImageUrls(): string[] {
    return this.imagePreviews
      .filter((preview) => !preview.file)
      .map((preview) => preview.src);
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
      },
    });
  }
}