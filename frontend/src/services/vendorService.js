// Everything a signed-in, approved vendor can do.
// The backend must only ever return THIS vendor's products and orders: it takes the vendor
// from the login token (req.user.id), never from anything the browser sends.
//
// Endpoints this file expects (see frontend/API_CONTRACT.md):
//   GET    /api/vendor/stats
//   GET    /api/vendor/products
//   GET    /api/vendor/products/:id
//   POST   /api/vendor/products
//   PATCH  /api/vendor/products/:id
//   DELETE /api/vendor/products/:id
//   GET    /api/vendor/orders
//   PATCH  /api/vendor/orders/:id/status   { status }
//   GET    /api/categories

import { USE_MOCKS } from '../config';
import { apiClient, unwrap } from './api';
import { delay, fail, newId, orderTotal, readDb, requireUser, withNames, writeDb } from './mockDb';

// Which status an order may move to next. The backend should enforce the same rules.
export const ORDER_NEXT_STATUS = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const LOW_STOCK = 5;

const checkProduct = (data) => {
  const errors = [];
  if (!data.name || data.name.trim().length < 3) errors.push({ field: 'name', message: 'Name must be at least 3 characters' });
  if (!(Number(data.price) > 0)) errors.push({ field: 'price', message: 'Price must be more than 0' });
  if (!Number.isInteger(Number(data.stock)) || Number(data.stock) < 0) errors.push({ field: 'stock', message: 'Stock must be a whole number, 0 or more' });
  if (!data.categoryId) errors.push({ field: 'categoryId', message: 'Choose a category' });
  if (errors.length) fail(400, 'Validation failed', errors);
};

const cleanProduct = (data) => ({
  name: data.name.trim(),
  description: (data.description || '').trim(),
  price: Number(data.price),
  stock: Number(data.stock),
  categoryId: data.categoryId,
  imageUrl: (data.imageUrl || '').trim(),
});

// Finds a product that belongs to this vendor, or answers 404 (never reveals another vendor's product).
const findOwnProduct = (db, vendor, id) => {
  const product = db.products.find((item) => item.id === id && item.vendorId === vendor.id);
  if (!product) fail(404, 'Product not found');
  return product;
};

const mock = {
  async stats() {
    await delay();
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    const products = db.products.filter((item) => item.vendorId === vendor.id);
    const orders = db.orders.filter((item) => item.vendorId === vendor.id);
    return {
      stats: {
        totalProducts: products.length,
        approvedProducts: products.filter((p) => p.status === 'approved').length,
        pendingProducts: products.filter((p) => p.status === 'pending').length,
        lowStockProducts: products.filter((p) => p.stock <= LOW_STOCK).length,
        totalOrders: orders.length,
        openOrders: orders.filter((o) => ['pending', 'processing'].includes(o.status)).length,
        revenue: orders.filter((o) => o.paymentStatus === 'paid').reduce((sum, o) => sum + orderTotal(o), 0),
      },
      recentOrders: orders
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
        .map((o) => ({ ...o, total: orderTotal(o) })),
    };
  },

  async listProducts() {
    await delay();
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    const products = db.products
      .filter((item) => item.vendorId === vendor.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => withNames(db, item));
    return { products };
  },

  async getProduct(id) {
    await delay(200);
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    return { product: withNames(db, findOwnProduct(db, vendor, id)) };
  },

  async createProduct(data) {
    await delay();
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    checkProduct(data);
    const product = {
      id: newId('p'),
      vendorId: vendor.id,
      ...cleanProduct(data),
      status: 'pending', // every new product waits for admin approval
      rejectionReason: '',
      createdAt: new Date().toISOString(),
    };
    db.products.push(product);
    writeDb(db);
    return { product: withNames(db, product) };
  },

  async updateProduct(id, data) {
    await delay();
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    const product = findOwnProduct(db, vendor, id);
    checkProduct(data);
    // An edited product goes back to the admin for review.
    Object.assign(product, cleanProduct(data), { status: 'pending', rejectionReason: '' });
    writeDb(db);
    return { product: withNames(db, product) };
  },

  async deleteProduct(id) {
    await delay();
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    findOwnProduct(db, vendor, id);
    db.products = db.products.filter((item) => item.id !== id);
    writeDb(db);
    return {};
  },

  async listOrders() {
    await delay();
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    const orders = db.orders
      .filter((item) => item.vendorId === vendor.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((o) => ({ ...o, total: orderTotal(o) }));
    return { orders };
  },

  async updateOrderStatus(id, status) {
    await delay();
    const db = readDb();
    const vendor = requireUser(db, 'vendor');
    const order = db.orders.find((item) => item.id === id && item.vendorId === vendor.id);
    if (!order) fail(404, 'Order not found');
    if (!ORDER_NEXT_STATUS[order.status]?.includes(status)) {
      fail(400, `An order that is ${order.status} cannot be marked as ${status}`);
    }
    order.status = status;
    // Cash on Delivery is paid when the parcel is delivered.
    if (status === 'delivered' && order.paymentMethod === 'cod') order.paymentStatus = 'paid';
    writeDb(db);
    return { order: { ...order, total: orderTotal(order) } };
  },

  async listCategories() {
    await delay(150);
    return { categories: readDb().categories };
  },
};

export const getVendorStats = async () =>
  USE_MOCKS ? mock.stats() : unwrap(await apiClient.get('/vendor/stats'));

export const getMyProducts = async () =>
  USE_MOCKS ? mock.listProducts() : unwrap(await apiClient.get('/vendor/products'));

export const getMyProduct = async (id) =>
  USE_MOCKS ? mock.getProduct(id) : unwrap(await apiClient.get(`/vendor/products/${id}`));

export const createProduct = async (data) =>
  USE_MOCKS ? mock.createProduct(data) : unwrap(await apiClient.post('/vendor/products', data));

export const updateProduct = async (id, data) =>
  USE_MOCKS ? mock.updateProduct(id, data) : unwrap(await apiClient.patch(`/vendor/products/${id}`, data));

export const deleteProduct = async (id) =>
  USE_MOCKS ? mock.deleteProduct(id) : unwrap(await apiClient.delete(`/vendor/products/${id}`));

export const getMyOrders = async () =>
  USE_MOCKS ? mock.listOrders() : unwrap(await apiClient.get('/vendor/orders'));

export const updateOrderStatus = async (id, status) =>
  USE_MOCKS
    ? mock.updateOrderStatus(id, status)
    : unwrap(await apiClient.patch(`/vendor/orders/${id}/status`, { status }));

export const getCategories = async () =>
  USE_MOCKS ? mock.listCategories() : unwrap(await apiClient.get('/categories'));
