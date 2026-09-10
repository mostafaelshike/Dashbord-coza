import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Sections } from './component/sections/sections';
import { AddSections } from './component/add-sections/add-sections';
const routes: Routes = [
  {
    path: 'add',
    component: AddSections
  },
  {
    path: '',
    component: Sections
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SectionsRoutingModule { }
