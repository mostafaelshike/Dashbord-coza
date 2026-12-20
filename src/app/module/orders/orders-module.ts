import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Header } from '../../shared/header/header';
import { OrdersRoutingModule } from './orders-routing-module';
import { Orders } from './component/orders/orders';
import { Pagination } from '../../shared/pagination/pagination';
import { SkeletonLoader } from '../../shared/skeleton-loader/skeleton-loader';
import { TableTextTooltipDirective } from '../../shared/table-text-tooltip.directive';

@NgModule({
  declarations: [Orders],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    OrdersRoutingModule,
    Header,
    Pagination,
    SkeletonLoader,
    TableTextTooltipDirective,
  ],
})
export class OrdersModule {}
