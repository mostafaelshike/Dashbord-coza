import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Header } from '../../shared/header/header';
import { ProductRoutingModule } from './product-routing-module';
import { Product } from './component/product/product';
import { AddProduct } from './component/add-product/add-product';
import { Pagination } from '../../shared/pagination/pagination';
import { TableTextTooltipDirective } from '../../shared/table-text-tooltip.directive';


@NgModule({
  declarations: [
    Product,
    AddProduct
  ],
  imports: [
    CommonModule,
    FormsModule,
    ProductRoutingModule,
    Header,
    Pagination,
    TableTextTooltipDirective
  ]
})
export class ProductModule { }
