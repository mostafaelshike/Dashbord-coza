import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // 1. استيراد FormsModule

import { BrandsRoutingModule } from './brands-routing-module';
import { Brand } from './component/brand/brand';
import { Header } from '../../shared/header/header';
import { AddBrand } from './component/add-brand/add-brand';

@NgModule({
  declarations: [
    Brand,
    AddBrand
  ],
  imports: [
    CommonModule,
    FormsModule, // 2. إضافته هنا
    BrandsRoutingModule,
    Header
  ]
})
export class BrandsModule { }