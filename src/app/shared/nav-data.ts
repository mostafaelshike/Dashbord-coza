export interface NavChild {
  path: string;
  label: string;
  exact?: boolean;
}

export interface NavItem {
  path?: string;
  label: string;
  icon: string;
  group?: string;
  badge?: string;
  children?: NavChild[];
  isOpen?: boolean;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAVBAR_DATA: NavItem[] = [
  {
    group: 'نظرة عامة',
    path: '/dashboard/statistics',
    label: 'الإحصائيات',
    icon: 'bi bi-grid-1x2-fill',
  },
  {
    group: 'إدارة الكتالوج',
    path: '/dashboard/sections',
    label: 'الأقسام',
    icon: 'bi bi-collection-fill',
    isOpen: false,
    children: [
      { path: '/dashboard/sections', label: 'جميع الأقسام', exact: true },
      { path: '/dashboard/sections/add', label: 'إضافة قسم جديد', exact: true },
    ],
  },
  {
    group: 'إدارة الكتالوج',
    path: '/dashboard/brands',
    label: 'العلامات التجارية',
    icon: 'bi bi-tags-fill',
  },
  {
    group: 'إدارة الكتالوج',
    path: '/dashboard/product',
    label: 'المنتجات',
    icon: 'bi bi-box-seam-fill',
  },
  {
    group: 'المبيعات والعملاء',
    path: '/dashboard/orders',
    label: 'الطلبات',
    icon: 'bi bi-bag-check-fill',
  },
  {
    group: 'المبيعات والعملاء',
    path: '/dashboard/users',
    label: 'المستخدمين',
    icon: 'bi bi-people-fill',
  },
  {
    group: 'النظام والحساب',
    path: '/dashboard/sting',
    label: 'الإعدادات',
    icon: 'bi bi-gear-fill',
  },
];

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'نظرة عامة',
    items: NAVBAR_DATA.filter((item) => item.group === 'نظرة عامة'),
  },
  {
    title: 'إدارة الكتالوج',
    items: NAVBAR_DATA.filter((item) => item.group === 'إدارة الكتالوج'),
  },
  {
    title: 'المبيعات والعملاء',
    items: NAVBAR_DATA.filter((item) => item.group === 'المبيعات والعملاء'),
  },
  {
    title: 'النظام والحساب',
    items: NAVBAR_DATA.filter((item) => item.group === 'النظام والحساب'),
  },
];
