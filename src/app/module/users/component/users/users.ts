import { ChangeDetectorRef, Component, HostListener, OnInit, computed, signal } from '@angular/core';
import { UsersApi } from '../../../../core/services/catalog-api';
import { ConfirmDialogService } from '../../../../core/services/dialog';

@Component({
  selector: 'app-users',
  standalone: false,
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit {
  isLoading = signal(false);
  hasError = signal(false);
  saving = false;

  searchTerm = signal('');
  roleFilter = signal<'all' | 'admin' | 'user'>('all');

  usersList = signal<any[]>([]);
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  userToDelete: any = null;
  selectedUser: any = null;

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

  constructor(
    private usersApi: UsersApi,
    private cdr: ChangeDetectorRef,
    private confirmDialog: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    this.load();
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

  async openDeleteModal(user: any): Promise<void> {
    const confirmed = await this.confirmDialog.open({
      title: 'تأكيد حذف المستخدم',
      message: 'هل أنت متأكد من حذف حساب المستخدم؟',
      itemName: user.name,
      confirmText: 'نعم، حذف',
      cancelText: 'إلغاء',
      variant: 'danger',
      icon: 'bi-trash3-fill',
    });

    if (!confirmed) return;
    this.userToDelete = user;
    this.confirmDelete();
  }

  openDetailsModal(user: any): void {
    this.selectedUser = user;
    document.body.style.overflow = 'hidden';
    this.cdr.markForCheck();
  }

  closeDetailsModal(): void {
    this.selectedUser = null;
    document.body.style.removeProperty('overflow');
    this.cdr.markForCheck();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedUser) this.closeDetailsModal();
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
        this.userToDelete = null;
        this.cdr.markForCheck();
      },
      error: () => {
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }
}
