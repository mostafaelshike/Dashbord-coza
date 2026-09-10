import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Statistics } from './component/statistics/statistics';
const routes: Routes = [
  {
    path: '',
    component: Statistics
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StatisticsRoutingModule { }
