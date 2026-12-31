// The sidebar links for each role. Adding a page to the menu = adding one line here.
export const NAVIGATION = {
  vendor: [
    { to: '/vendor/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/vendor/products', label: 'Products', icon: 'box' },
    { to: '/vendor/orders', label: 'Orders', icon: 'cart' },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/admin/vendors', label: 'Vendors', icon: 'store' },
    { to: '/admin/products', label: 'Products', icon: 'box' },
    { to: '/admin/customers', label: 'Customers', icon: 'users' },
    { to: '/admin/categories', label: 'Categories', icon: 'tag' },
  ],
};
