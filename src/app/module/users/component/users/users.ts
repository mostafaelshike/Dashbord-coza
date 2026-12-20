import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { UsersApi } from '../../../../core/services/catalog-api';

@Component({
  selector: 'app-users',
  standalone: false,
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit, OnDestroy {
  isLoading = signal(false);
  hasError = signal(false);
  isDeleteModalOpen = false;
  selectedUser: any = null;
  saving = false;

  searchTerm = signal('');
  roleFilter = signal<'all' | 'admin' | 'user'>('all');

  usersList = signal<any[]>([]);
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  userToDelete: any = null;

  adminCount = computed(() => this.usersList().filter((u) => u.role === 'admin').length);
  customerCount = computed(() => this.usersList().filter((u) => u.role !== 'admin').length);
  withAddressesCount = computed(() => this.usersList().filter((u) => u.addressesCount > 0).length);

  filteredUsers = computed(() => {
    let list = [...this.usersList()];
    const term = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();

    if (term) {
      list = list.filter((u) =>
        `${u.name} ${u.email} ${u.phone} ${u.primaryCity}`.toLowerCase().includes(term)
      );
    }

    if (role !== 'all') {
      list = list.filter((u) => u.role === role);
    }

    return list;
  });

  constructor(private usersApi: UsersApi, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.restorePageScroll();
  }

  load(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.usersApi.listAll().subscribe({
      next: (users: any) => {
        const data = Array.isArray(users) ? users : [];
        this.usersList.set(data.map((user: any) => this.mapUser(user)));
        this.totalItems = data.length;
        this.currentPage = Math.min(
          this.currentPage,
          Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize))
        );
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  private mapUser(user: any) {
    return {
      ...user,
      id: user._id || user.id,
      roleClass: user.role === 'admin' ? 'ds-badge--brand' : 'ds-badge--neutral',
      addresses: Array.isArray(user.addresses) ? user.addresses : [],
      addressesCount: user.addresses?.length ?? 0,
      primaryCity: user.addresses?.[0]?.city ?? '-',
      createdAt: user.createdAt ? new Date(user.createdAt).toLocaleDateString('ar-IQ') : '-',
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

  onRoleFilterChange(value: string): void {
    this.roleFilter.set(value as 'all' | 'admin' | 'user');
    this.currentPage = 1;
  }

  changePage(page: number): void {
    this.currentPage = page;
  }

  changePageSize(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
  }

  get pagedUsers(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredUsers().slice(start, start + this.pageSize);
  }

  openDetailsModal(user: any): void {
    this.selectedUser = user;
    this.lockPageScroll();
  }

  closeDetailsModal(): void {
    this.selectedUser = null;
    this.restorePageScroll();
  }

  openDeleteModal(user: any): void {
    this.userToDelete = user;
    this.isDeleteModalOpen = true;
    this.lockPageScroll();
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.userToDelete = null;
    this.restorePageScroll();
  }

  private lockPageScroll(): void {
    document.body.style.overflow = 'hidden';
  }

  private restorePageScroll(): void {
    if (this.selectedUser || this.isDeleteModalOpen) return;
    document.body.style.removeProperty('overflow');
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isDeleteModalOpen) {
      this.closeDeleteModal();
    } else if (this.selectedUser) {
      this.closeDetailsModal();
    }
  }

  confirmDelete(): void {
    if (!this.userToDelete || this.saving) return;

    this.saving = true;
    const id = this.userToDelete.id;

    this.usersApi.delete(id).subscribe({
      next: () => {
        this.usersList.update((list) => list.filter((u) => u.id !== id));
        this.totalItems = this.usersList().length;
        this.currentPage = Math.min(
          this.currentPage,
          Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize))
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
