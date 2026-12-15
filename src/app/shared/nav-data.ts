export interface NavChild {
  path: string;
  label: string;
}

export interface NavItem {
  path?: string;
  label: string;
  icon: string;
  children?: NavChild[];
  isOpen?: boolean;
}

export const NAVBAR_DATA: NavItem[] = [
  {
    path: '/dashboard/statistics', 
    label: 'الإحصائيات', 
    icon: 'bi bi-grid-1x2',
  },
  { 
    path: '/dashboard/sections', 
    label: 'الأقسام', 
    icon: 'bi bi-collection',
  },
  { 
    path: '/dashboard/brands', 
    label: 'العلامات التجارية', 
    icon: 'bi bi-tags',
  },
  { 
    path: '/dashboard/product',
    label: 'المنتجات',
    icon: 'bi bi-box-seam',
  },
  { 
    path: '/dashboard/orders',
    label: 'الطلبات', 
    icon: 'bi bi-bag-check',
  }, 
  { 
    path: '/dashboard/users',
    label: 'المستخدمين', 
    icon: 'bi bi-people', 
  },
  {
    path: '/dashboard/sting', 
    label: 'الإعدادات',
    icon: 'bi bi-gear', 
  },
];