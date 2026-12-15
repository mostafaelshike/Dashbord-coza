import { Component, OnInit, signal, computed } from '@angular/core';
import { UsersApi } from '../../../../core/services/catalog-api';

@Component({
  selector: 'app-users',
  standalone: false,
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit {
  isLoading = signal(false);
  isDeleteModalOpen = false;
  saving = false;

  searchTerm = signal('');

  roleFilter = signal<'all' | 'admin' | 'user'>('all');

  usersList = signal<any[]>([]);
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  userToDelete: any = null;

  filteredUsers = computed(() => {
    let list = [...this.usersList()];
    const term = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();

    if (term) {
      list = list.filter((u) =>
        `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(term)
      );
    }

    if (role !== 'all') {
      list = list.filter((u) => u.role === role);
    }

    return list;
  });

  constructor(private usersApi: UsersApi) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    const startTime = Date.now();

    this.usersApi.listAll().subscribe({
      next: (users: any) => {
        const data = Array.isArray(users) ? users : [];
        this.usersList.set(data.map((user: any) => this.mapUser(user)));
        this.totalItems = data.length;
        this.currentPage = Math.min(this.currentPage, Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize)));
        this.ensureMinLoadingTime(startTime);
      },
      error: () => {
        this.ensureMinLoadingTime(startTime);
      },
    });
  }

  private ensureMinLoadingTime(startTime: number, minTime = 2000): void {
    const elapsed = Date.now() - startTime;
    if (elapsed < minTime) {
      setTimeout(() => this.isLoading.set(false), minTime - elapsed);
    } else {
      this.isLoading.set(false);
    }
  }

  private mapUser(user: any) {
    return {
      ...user,
      id: user._id || user.id,
      roleClass: user.role === 'admin' ? 'role-admin' : 'role-user',
      addressesCount: user.addresses?.length ?? 0,
      primaryCity: user.addresses?.[0]?.city ?? '-',
      createdAt: user.createdAt
        ? new Date(user.createdAt).toLocaleDateString('ar-IQ')
        : '-',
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
    this.load();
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

  openDeleteModal(user: any): void {
    this.userToDelete = user;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.userToDelete = null;
  }

  confirmDelete(): void {
    if (!this.userToDelete || this.saving) return;

    this.saving = true;
    const id = this.userToDelete.id;
    const startTime = Date.now();

    this.usersApi.delete(id).subscribe({
      next: () => {
        this.usersList.update((list) => list.filter((u) => u.id !== id));
        this.totalItems = Math.max(0, this.totalItems - 1);
        if (this.usersList().length === 0 && this.currentPage > 1) {
          this.currentPage -= 1;
        } 
        this.currentPage = Math.min(this.currentPage, Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize)));
        this.finishDeleting(startTime);
      },
      error: () => {
        this.saving = false;
      },
    });
  }

  private finishDeleting(startTime: number): void {
    const elapsed = Date.now() - startTime;
    const minTime = 800;

    const closeAndRefresh = () => {
      this.saving = false;
      this.closeDeleteModal();
      this.isLoading.set(true);
      setTimeout(() => this.isLoading.set(false), 1400);
    };

    if (elapsed < minTime) {
      setTimeout(closeAndRefresh, minTime - elapsed);
    } else {
      closeAndRefresh();
    }
  }
}