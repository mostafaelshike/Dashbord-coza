import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UsersRoutingModule } from './users-routing-module';
import { Users } from './component/users/users';
import { Header } from '../../shared/header/header';
import { Pagination } from '../../shared/pagination/pagination';

@NgModule({
  declarations: [
    Users
  ],
  imports: [
    CommonModule,
    FormsModule,
    UsersRoutingModule,
    Header,
    Pagination
  ]
})
export class UsersModule { }
