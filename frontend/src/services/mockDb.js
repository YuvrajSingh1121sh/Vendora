// A small pretend database kept in the browser (localStorage).
// It lets the vendor and admin pages work before the real backend APIs exist.
// It follows the same rules the real backend must follow, for example:
//   - vendors only ever see their own products and orders
//   - pending or rejected vendors cannot sign in
// Turn it off with VITE_USE_MOCKS=false in frontend/.env.

import { getToken } from '../utils/storage';

const DB_KEY = 'vendora.mockdb.v1';

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

// Test accounts (stand-in data only, never real people or passwords).
const seed = () => ({
  users: [
    { id: 'u-admin', name: 'Vendora Admin', email: 'admin@vendora.test', password: 'Admin@1234', role: 'admin', vendorStatus: 'not_applicable', isActive: true, createdAt: daysAgo(60) },
    { id: 'u-v1', name: 'Riya Textiles', email: 'vendor@vendora.test', password: 'Vendor@1234', role: 'vendor', vendorStatus: 'approved', isActive: true, createdAt: daysAgo(40) },
    { id: 'u-v2', name: 'Green Leaf Organics', email: 'greenleaf@vendora.test', password: 'Vendor@1234', role: 'vendor', vendorStatus: 'approved', isActive: true, createdAt: daysAgo(30) },
    { id: 'u-v3', name: 'Kumar Electronics', email: 'pending@vendora.test', password: 'Vendor@1234', role: 'vendor', vendorStatus: 'pending', isActive: true, createdAt: daysAgo(2) },
    { id: 'u-v4', name: 'Old Bazaar Traders', email: 'rejected@vendora.test', password: 'Vendor@1234', role: 'vendor', vendorStatus: 'rejected', isActive: true, createdAt: daysAgo(12) },
    { id: 'u-c1', name: 'Aisha Khan', email: 'aisha@vendora.test', password: 'Customer@1234', role: 'customer', vendorStatus: 'not_applicable', isActive: true, createdAt: daysAgo(20) },
    { id: 'u-c2', name: 'Rahul Mehta', email: 'rahul@vendora.test', password: 'Customer@1234', role: 'customer', vendorStatus: 'not_applicable', isActive: true, createdAt: daysAgo(14) },
    { id: 'u-c3', name: 'Chidi Okafor', email: 'chidi@vendora.test', password: 'Customer@1234', role: 'customer', vendorStatus: 'not_applicable', isActive: false, createdAt: daysAgo(9) },
  ],
  categories: [
    { id: 'c-fashion', name: 'Fashion', description: 'Clothing, shoes and accessories', createdAt: daysAgo(60) },
    { id: 'c-home', name: 'Home & Kitchen', description: 'Furniture, decor and kitchenware', createdAt: daysAgo(60) },
    { id: 'c-grocery', name: 'Grocery', description: 'Fresh and packaged food', createdAt: daysAgo(60) },
    { id: 'c-electronics', name: 'Electronics', description: 'Phones, laptops and gadgets', createdAt: daysAgo(60) },
    { id: 'c-beauty', name: 'Beauty', description: 'Skincare and personal care', createdAt: daysAgo(60) },
  ],
  products: [
    { id: 'p1', vendorId: 'u-v1', name: 'Handloom Cotton Saree', description: 'Soft cotton saree with a woven border.', price: 2499, stock: 14, categoryId: 'c-fashion', imageUrl: '', status: 'approved', rejectionReason: '', createdAt: daysAgo(25) },
    { id: 'p2', vendorId: 'u-v1', name: 'Block-Print Kurta', description: 'Hand block-printed kurta in breathable cotton.', price: 1299, stock: 3, categoryId: 'c-fashion', imageUrl: '', status: 'approved', rejectionReason: '', createdAt: daysAgo(20) },
    { id: 'p3', vendorId: 'u-v1', name: 'Embroidered Cushion Cover', description: 'Set of two cushion covers with mirror work.', price: 799, stock: 22, categoryId: 'c-home', imageUrl: '', status: 'pending', rejectionReason: '', createdAt: daysAgo(1) },
    { id: 'p4', vendorId: 'u-v1', name: 'Silk Scarf', description: 'Lightweight silk scarf.', price: 999, stock: 0, categoryId: 'c-fashion', imageUrl: '', status: 'rejected', rejectionReason: 'Please add a clear product photo.', createdAt: daysAgo(6) },
    { id: 'p5', vendorId: 'u-v2', name: 'Organic Honey 500g', description: 'Raw forest honey, unprocessed.', price: 449, stock: 40, categoryId: 'c-grocery', imageUrl: '', status: 'approved', rejectionReason: '', createdAt: daysAgo(18) },
    { id: 'p6', vendorId: 'u-v2', name: 'Cold-Pressed Coconut Oil', description: '1 litre cold-pressed coconut oil.', price: 389, stock: 4, categoryId: 'c-grocery', imageUrl: '', status: 'pending', rejectionReason: '', createdAt: daysAgo(2) },
    { id: 'p7', vendorId: 'u-v2', name: 'Aloe Vera Gel', description: 'Pure aloe vera gel for skin and hair.', price: 299, stock: 30, categoryId: 'c-beauty', imageUrl: '', status: 'approved', rejectionReason: '', createdAt: daysAgo(10) },
  ],
  orders: [
    { id: 'o1', orderNumber: 'VND-1001', vendorId: 'u-v1', customerId: 'u-c1', customerName: 'Aisha Khan', items: [{ productId: 'p1', name: 'Handloom Cotton Saree', quantity: 1, price: 2499 }], paymentMethod: 'card', paymentStatus: 'paid', status: 'delivered', shippingCity: 'Pune', createdAt: daysAgo(12) },
    { id: 'o2', orderNumber: 'VND-1002', vendorId: 'u-v1', customerId: 'u-c2', customerName: 'Rahul Mehta', items: [{ productId: 'p2', name: 'Block-Print Kurta', quantity: 2, price: 1299 }], paymentMethod: 'cod', paymentStatus: 'pending', status: 'processing', shippingCity: 'Delhi', createdAt: daysAgo(3) },
    { id: 'o3', orderNumber: 'VND-1003', vendorId: 'u-v1', customerId: 'u-c1', customerName: 'Aisha Khan', items: [{ productId: 'p2', name: 'Block-Print Kurta', quantity: 1, price: 1299 }, { productId: 'p1', name: 'Handloom Cotton Saree', quantity: 1, price: 2499 }], paymentMethod: 'cod', paymentStatus: 'pending', status: 'pending', shippingCity: 'Mumbai', createdAt: daysAgo(0) },
    { id: 'o4', orderNumber: 'VND-1004', vendorId: 'u-v2', customerId: 'u-c2', customerName: 'Rahul Mehta', items: [{ productId: 'p5', name: 'Organic Honey 500g', quantity: 3, price: 449 }], paymentMethod: 'card', paymentStatus: 'paid', status: 'shipped', shippingCity: 'Delhi', createdAt: daysAgo(4) },
  ],
});

// ---------- reading and writing ----------

export const readDb = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY));
    if (saved?.users) return saved;
  } catch {
    // fall through to a fresh copy
  }
  const fresh = seed();
  writeDb(fresh);
  return fresh;
};

export const writeDb = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

// Start again with the original test data (handy when testing).
export const resetMockDb = () => writeDb(seed());

// ---------- helpers used by the mock services ----------

// Waits a little, so loading spinners show up just like with a real server.
export const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

// Throws an error shaped exactly like an axios error from the real backend.
export const fail = (status, message, errors) => {
  const error = new Error(message);
  error.response = { status, data: { success: false, message, ...(errors ? { errors } : {}) } };
  throw error;
};

export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// The mock token is "mock.<userId>". This finds who is signed in, like the backend's authenticate middleware.
export const requireUser = (db, ...allowedRoles) => {
  const token = getToken() || '';
  const userId = token.startsWith('mock.') ? token.slice(5) : null;
  const user = db.users.find((item) => item.id === userId);
  if (!user) fail(401, 'Authentication required. Please provide a valid token.');
  if (!user.isActive) fail(403, 'Your account has been deactivated');
  if (user.role === 'vendor' && user.vendorStatus !== 'approved') fail(403, 'Your vendor account is not approved');
  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    fail(403, 'You do not have permission to access this resource');
  }
  return user;
};

// The user fields that are safe to send to the browser (never the password).
export const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  vendorStatus: user.vendorStatus,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

// Adds the vendor's and category's names to a product, as the API would.
export const withNames = (db, product) => ({
  ...product,
  vendorName: db.users.find((user) => user.id === product.vendorId)?.name || 'Unknown vendor',
  categoryName: db.categories.find((category) => category.id === product.categoryId)?.name || 'Uncategorised',
});

export const orderTotal = (order) => order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
