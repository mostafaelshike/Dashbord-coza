import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UsersRoutingModule } from './users-routing-module';
import { Users } from './component/users/users';
import { Header } from '../../shared/header/header';

@NgModule({
  declarations: [
    Users
  ],
  imports: [
    CommonModule,
    UsersRoutingModule,
    Header
  ]
})
export class UsersModule { }
