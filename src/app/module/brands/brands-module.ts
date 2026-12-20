import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { BrandsRoutingModule } from './brands-routing-module';
import { Brand } from './component/brand/brand';
import { Header } from '../../shared/header/header';
import { AddBrand } from './component/add-brand/add-brand';
import { Pagination } from '../../shared/pagination/pagination';
import { SkeletonLoader } from '../../shared/skeleton-loader/skeleton-loader';
import { TableTextTooltipDirective } from '../../shared/table-text-tooltip.directive';

@NgModule({
  declarations: [Brand, AddBrand],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    BrandsRoutingModule,
    Header,
    Pagination,
    SkeletonLoader,
    TableTextTooltipDirective,
  ],
})
export class BrandsModule {}
