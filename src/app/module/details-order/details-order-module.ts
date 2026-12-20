import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { DetailsOrderRoutingModule } from './details-order-routing-module';
import { DetailsOrder } from './component/details-order/details-order';
import { Header } from '../../shared/header/header';
import { SkeletonLoader } from '../../shared/skeleton-loader/skeleton-loader';

@NgModule({
  declarations: [
    DetailsOrder
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    DetailsOrderRoutingModule,
    Header,
    SkeletonLoader
  ]
})
export class DetailsOrderModule { }
