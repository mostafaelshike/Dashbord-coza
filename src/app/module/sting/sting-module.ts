import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Header } from '../../shared/header/header';
import { SkeletonLoader } from '../../shared/skeleton-loader/skeleton-loader';
import { StingRoutingModule } from './sting-routing-module';
import { Sting } from './component/sting/sting';

@NgModule({
  declarations: [Sting],
  imports: [CommonModule, FormsModule, StingRoutingModule, Header, SkeletonLoader],
})
export class StingModule {}
