import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Header } from '../../shared/header/header';
import { StatisticsRoutingModule } from './statistics-routing-module';
import { Statistics } from './component/statistics/statistics';
import { NgApexchartsModule } from 'ng-apexcharts'; // أضف هذا السطر

@NgModule({
  declarations: [
    Statistics
  ],
  imports: [
    CommonModule,
    StatisticsRoutingModule,
    Header,
    NgApexchartsModule // أضف هذا السطر هنا أيضاً
  ]
})
export class StatisticsModule { }