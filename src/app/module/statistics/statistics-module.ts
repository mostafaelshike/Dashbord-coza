import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Header } from '../../shared/header/header';
import { StatisticsRoutingModule } from './statistics-routing-module';
import { Statistics } from './component/statistics/statistics';
import { NgApexchartsModule } from 'ng-apexcharts';

@NgModule({
  declarations: [
    Statistics
  ],
  imports: [
    CommonModule,
    StatisticsRoutingModule,
    Header,
    NgApexchartsModule
  ]
})
export class StatisticsModule { }