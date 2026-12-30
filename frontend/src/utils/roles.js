// Where each role lands after signing in.
export const homeFor = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'vendor') return '/vendor/dashboard';
  return '/'; // customers: the storefront
};
