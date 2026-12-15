import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { BrandsRoutingModule } from './brands-routing-module';
import { Brand } from './component/brand/brand';
import { Header } from '../../shared/header/header';
import { AddBrand } from './component/add-brand/add-brand';
import { Pagination } from '../../shared/pagination/pagination';

@NgModule({
  declarations: [
    Brand,
    AddBrand
  ],
  imports: [
    CommonModule,
    FormsModule,
    BrandsRoutingModule,
    Header,
    Pagination
  ]
})
export class BrandsModule { }