import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DetailsOrderRoutingModule } from './details-order-routing-module';
import { DetailsOrder } from './component/details-order/details-order';


@NgModule({
  declarations: [
    DetailsOrder
  ],
  imports: [
    CommonModule,
    DetailsOrderRoutingModule
  ]
})
export class DetailsOrderModule { }
