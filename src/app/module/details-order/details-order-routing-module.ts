import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DetailsOrder } from './component/details-order/details-order';
const routes: Routes = [
  {
    path: '',
    component: DetailsOrder
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DetailsOrderRoutingModule { }
