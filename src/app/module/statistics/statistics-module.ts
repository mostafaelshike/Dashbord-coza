import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';
import { Header } from '../../shared/header/header';
import { SkeletonLoader } from '../../shared/skeleton-loader/skeleton-loader';
import { StatisticsRoutingModule } from './statistics-routing-module';
import { Statistics } from './component/statistics/statistics';

@NgModule({
  declarations: [
    Statistics
  ],
  imports: [
    CommonModule,
    RouterModule,
    StatisticsRoutingModule,
    Header,
    SkeletonLoader,
    NgApexchartsModule
  ]
})
export class StatisticsModule { }
