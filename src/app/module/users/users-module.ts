import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UsersRoutingModule } from './users-routing-module';
import { Users } from './component/users/users';
import { Header } from '../../shared/header/header';
import { Pagination } from '../../shared/pagination/pagination';
import { SkeletonLoader } from '../../shared/skeleton-loader/skeleton-loader';
import { TableTextTooltipDirective } from '../../shared/table-text-tooltip.directive';

@NgModule({
  declarations: [Users],
  imports: [
    CommonModule,
    FormsModule,
    UsersRoutingModule,
    Header,
    Pagination,
    SkeletonLoader,
    TableTextTooltipDirective,
  ],
})
export class UsersModule {}
