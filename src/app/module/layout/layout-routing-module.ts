import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Layout } from './component/layout/layout';
const routes: Routes = [
  {
    path: '', 
    component: Layout,

     children: [
     { path: '', redirectTo: 'statistics', pathMatch: 'full' },
      {
        path: 'statistics',
        loadChildren: () => import('../statistics/statistics-module').then(m => m.StatisticsModule)
      },

      {
        path: 'product',
        loadChildren: () => import('../product/product-module').then(m => m.ProductModule)
      },
      {
        path: 'sections',
        loadChildren: () => import('../sections/sections-module').then(m => m.SectionsModule)
      },

      {
        path: 'brands',
        loadChildren: () => import('../brands/brands-module').then(m => m.BrandsModule)
      },

      {
        path: 'orders',
        loadChildren: () => import('../orders/orders-module').then(m => m.OrdersModule)
      },
      {
  path: 'users',
  loadChildren: () => import('../users/users-module').then(m => m.UsersModule)
},
      {
        path: 'details-order/:id',
        loadChildren: () => import('../details-order/details-order-module').then(m => m.DetailsOrderModule)
      },
      
    
      {
        path: 'sting',
        loadChildren: () => import('../sting/sting-module').then(m => m.StingModule)
      },

      
     
     
    
      
    ]

  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LayoutRoutingModule { }
