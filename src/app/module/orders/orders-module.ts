import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Header } from '../../shared/header/header';
import { OrdersRoutingModule } from './orders-routing-module';
import { Orders } from './component/orders/orders';


@NgModule({
  declarations: [
    Orders
  ],
  imports: [
    CommonModule,
    OrdersRoutingModule,
    Header
  ]
})
export class OrdersModule { }
