import { Component, OnInit, computed, signal } from '@angular/core';
import { BrandApi } from '../../../../core/services/catalog-api';

@Component({
  selector: 'app-brand',
  standalone: false,
  templateUrl: './brand.html',
  styleUrl: './brand.css',
})
export class Brand implements OnInit {
  isTableView = false;
  isModalOpen = false;
  isEditMode = false;
  searchTerm = signal('');
  brandForm = { name: '', productsCount: 0 };
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  saving = false;
  brandsList = signal<any[]>([]);

  filteredBrands = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.brandsList();
    if (!term) return list;
    return list.filter((brand) => brand.name.toLowerCase().includes(term));
  });

  constructor(private brands: BrandApi) {}

  ngOnInit(): void {
    this.brands.list().subscribe({
      next: (rows) => this.brandsList.set(rows.map((row) => this.mapBrand(row)))
    });
  }

  mapBrand(row: any) {
    return {
      id: row._id,
      name: row.name,
      image: row.image,
      productsCount: row.productsCount || 0
    };
  }

  toggleView(view: 'grid' | 'table'): void {
    this.isTableView = view === 'table';
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.brandForm = { name: '', productsCount: 0 };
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
    if (!file) return;
    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => this.imagePreview = reader.result as string;
    reader.readAsDataURL(file);
  }

  saveBrand(): void {
    if (!this.brandForm.name || !this.selectedFile || this.saving) return;
    this.saving = true;
    const formData = new FormData();
    formData.append('name', this.brandForm.name);
    formData.append('productsCount', this.brandForm.productsCount.toString());
    formData.append('image', this.selectedFile);
    this.brands.create(formData).subscribe({
      next: (created) => {
        this.brandsList.update((list) => [this.mapBrand(created), ...list]);
        this.saving = false;
        this.closeModal();
      },
      error: () => { this.saving = false; }
    });
  }
}
