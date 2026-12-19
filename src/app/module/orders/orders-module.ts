import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Header } from '../../shared/header/header';
import { OrdersRoutingModule } from './orders-routing-module';
import { Orders } from './component/orders/orders';
import { Pagination } from '../../shared/pagination/pagination';
import { TableTextTooltipDirective } from '../../shared/table-text-tooltip.directive';


@NgModule({
  declarations: [
    Orders
  ],
  imports: [
    CommonModule,
    FormsModule,
    OrdersRoutingModule,
    Header,
    Pagination,
    TableTextTooltipDirective
  ]
})
export class OrdersModule { }
