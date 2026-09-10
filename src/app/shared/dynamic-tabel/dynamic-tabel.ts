// import { Component, Input, Output, EventEmitter, HostListener, ChangeDetectorRef, NgZone } from '@angular/core';
// import { CommonModule } from '@angular/common';


// @Component({
//   selector: 'app-dynamic-tabel',
//   standalone: true,
//   imports: [CommonModule],
//   templateUrl: './dynamic-tabel.html',
//   styleUrl: './dynamic-tabel.css',
// })
// export class DynamicTabel {
//   @Input() columns: TableColumn[] = [];
//   @Input() data: any[] = [];
//   @Input() showDetailsAction: boolean = false;

//   // إضافات خاصة بالـ Pagination
//   @Input() showPagination: boolean = false; 
//   @Input() currentPage: number = 1;         
//   @Input() totalPages: number = 1;          

//   // @Output() toggleChange = new EventEmitter<TableToggleEvent>();
//   // @Output() actionClick = new EventEmitter<TableActionEvent>();
//   // @Output() pageChange = new EventEmitter<number>(); 

//   activeRow: any = null;
//   menuTop: number = 0;
//   menuLeft: number = 0;

//   constructor(
//     private cdr: ChangeDetectorRef,
//     private ngZone: NgZone
//   ) {}

//   nextPage(): void {
//     if (this.currentPage < this.totalPages) {
//       this.pageChange.emit(this.currentPage + 1);
//     }
//   }

//   prevPage(): void {
//     if (this.currentPage > 1) {
//       this.pageChange.emit(this.currentPage - 1);
//     }
//   }

//   goToPage(page: number): void {
//     if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
//       this.pageChange.emit(page);
//     }
//   }
  
//   @HostListener('document:click', ['$event'])
//   onDocumentClick(event: MouseEvent): void {
//     const target = event.target as HTMLElement;
//     if (!target.closest('.actions-cell') && !target.closest('.inline-action-menu')) {
//       this.activeRow = null;
//     }
//   }

//   @HostListener('window:scroll')
//   @HostListener('document:scroll')
//   onScroll(): void {
//     if (this.activeRow) {
//       this.activeRow = null;
//     }
//   }

//   @HostListener('window:resize')
//   onResize(): void {
//     if (this.activeRow) {
//       this.activeRow = null;
//     }
//   }

//   toggleRowMenu(row: any, event: MouseEvent): void {
//     event.stopPropagation();
//     if (this.activeRow === row) {
//       this.activeRow = null;
//       return;
//     }
//     const button = event.currentTarget as HTMLElement;
//     const rect = button.getBoundingClientRect();
//     this.activeRow = row;
//     this.menuTop = rect.bottom + 4;
//     this.menuLeft = rect.left - 30;
//   }

//   onToggleChange(row: any, event: Event): void {
//     const isChecked = (event.target as HTMLInputElement).checked;
//     this.toggleChange.emit({ row, checked: isChecked });
//   }

//   async onAction(action: string, row: any, event?: MouseEvent): Promise<void> {
//     if (event) {
//       event.stopPropagation();
//     }

//     if (action === 'delete') {
//       const currentRow = row;
//       this.activeRow = null; 
//       this.ngZone.run(() => {
//         this.actionClick.emit({ action: 'delete', row: currentRow });
//         this.cdr.detectChanges();
//       });
//     } else {
//       this.activeRow = null;
//       this.actionClick.emit({ action, row });
//     }
//   }

//   getBadgeClass(status: string): string {
//     if (!status) return 'badge-default';
//     if (status.includes('متوفر') && !status.includes('غير')) return 'badge-success';
//     if (status.includes('غير متوفر') || status.includes('ملغ')) return 'badge-danger';
//     if (status.includes('قيد') || status.includes('جار')) return 'badge-warning';
//     if (status.includes('تم')) return 'badge-info';
//     return 'badge-default';
//   }
// }