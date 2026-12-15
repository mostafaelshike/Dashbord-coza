import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SectionsRoutingModule } from './sections-routing-module';
import { Sections } from './component/sections/sections';
import { Header } from '../../shared/header/header';
import { AddSections } from './component/add-sections/add-sections';
import { Pagination } from '../../shared/pagination/pagination';

@NgModule({
  declarations: [
    Sections,
    AddSections
  ],
  imports: [
    CommonModule,
    FormsModule,
    SectionsRoutingModule,
    Header,
    Pagination
  ]
})
export class SectionsModule { }
