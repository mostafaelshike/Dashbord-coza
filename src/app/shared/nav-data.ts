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
    icon: 'assets/images/home.svg',
  },
  { 
    path: '/dashboard/sections', 
    label: 'الأقسام', 
    icon: 'assets/images/offree-consults.svg',
  },
  { 
    path: '/dashboard/brands', 
    label: 'العلامات التجارية', 
    icon: 'assets/images/brands.svg',
  },
  { 
    path: '/dashboard/product',
    label: 'المنتجات',
    icon: 'assets/images/market-partners.svg',
  },
  { 
    path: '/dashboard/orders',
    label: 'الطلبات', 
    icon: 'assets/images/zones.svg',
  }, 
  { 
    path: '/dashboard/users',
    label: 'المستخدمين', 
    icon: 'assets/images/our-story.svg', 
  },
  {
    path: '/dashboard/sting', 
    label: 'الإعدادات',
    icon: 'assets/images/our-support.svg', 
  },
];