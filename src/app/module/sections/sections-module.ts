import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { SectionsRoutingModule } from './sections-routing-module';
import { Sections } from './component/sections/sections';
import { Header } from '../../shared/header/header';
import { AddSections } from './component/add-sections/add-sections';
import { Pagination } from '../../shared/pagination/pagination';
import { SkeletonLoader } from '../../shared/skeleton-loader/skeleton-loader';
import { TableTextTooltipDirective } from '../../shared/table-text-tooltip.directive';

@NgModule({
  declarations: [Sections, AddSections],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SectionsRoutingModule,
    Header,
    Pagination,
    SkeletonLoader,
    TableTextTooltipDirective,
  ],
})
export class SectionsModule {}
