// Everything the admin can do. Every endpoint here must be protected on the backend with
// authenticate + authorize('admin'), the lead's two middlewares.
//
// Endpoints this file expects (see frontend/API_CONTRACT.md):
//   GET    /api/admin/stats
//   GET    /api/admin/vendors
//   PATCH  /api/admin/vendors/:id/status    { status: 'approved' | 'rejected' }
//   GET    /api/admin/products
//   PATCH  /api/admin/products/:id/status   { status: 'approved' | 'rejected', reason? }
//   GET    /api/admin/customers
//   PATCH  /api/admin/users/:id/active      { isActive }
//   GET    /api/admin/categories
//   POST   /api/admin/categories            { name, description }
//   PATCH  /api/admin/categories/:id        { name, description }
//   DELETE /api/admin/categories/:id

import { USE_MOCKS } from '../config';
import { apiClient, unwrap } from './api';
import { delay, fail, newId, orderTotal, publicUser, readDb, requireUser, withNames, writeDb } from './mockDb';

const byNewest = (a, b) => b.createdAt.localeCompare(a.createdAt);

const mock = {
  async stats() {
    await delay();
    const db = readDb();
    requireUser(db, 'admin');
    const vendors = db.users.filter((u) => u.role === 'vendor');
    return {
      stats: {
        totalCustomers: db.users.filter((u) => u.role === 'customer').length,
        totalVendors: vendors.filter((v) => v.vendorStatus === 'approved').length,
        pendingVendors: vendors.filter((v) => v.vendorStatus === 'pending').length,
        totalProducts: db.products.filter((p) => p.status === 'approved').length,
        pendingProducts: db.products.filter((p) => p.status === 'pending').length,
        totalOrders: db.orders.length,
        revenue: db.orders.filter((o) => o.paymentStatus === 'paid').reduce((sum, o) => sum + orderTotal(o), 0),
        totalCategories: db.categories.length,
      },
    };
  },

  async listVendors() {
    await delay();
    const db = readDb();
    requireUser(db, 'admin');
    const vendors = db.users
      .filter((u) => u.role === 'vendor')
      .sort(byNewest)
      .map((u) => ({
        ...publicUser(u),
        productCount: db.products.filter((p) => p.vendorId === u.id).length,
      }));
    return { vendors };
  },

  async setVendorStatus(id, status) {
    await delay();
    if (!['approved', 'rejected'].includes(status)) fail(400, 'Status must be approved or rejected');
    const db = readDb();
    requireUser(db, 'admin');
    const vendor = db.users.find((u) => u.id === id && u.role === 'vendor');
    if (!vendor) fail(404, 'Vendor not found');
    vendor.vendorStatus = status;
    writeDb(db);
    return { vendor: publicUser(vendor) };
  },

  async listProducts() {
    await delay();
    const db = readDb();
    requireUser(db, 'admin');
    return { products: db.products.slice().sort(byNewest).map((p) => withNames(db, p)) };
  },

  async setProductStatus(id, status, reason = '') {
    await delay();
    if (!['approved', 'rejected'].includes(status)) fail(400, 'Status must be approved or rejected');
    if (status === 'rejected' && !reason.trim()) {
      fail(400, 'Validation failed', [{ field: 'reason', message: 'Give the vendor a reason' }]);
    }
    const db = readDb();
    requireUser(db, 'admin');
    const product = db.products.find((p) => p.id === id);
    if (!product) fail(404, 'Product not found');
    product.status = status;
    product.rejectionReason = status === 'rejected' ? reason.trim() : '';
    writeDb(db);
    return { product: withNames(db, product) };
  },

  async listCustomers() {
    await delay();
    const db = readDb();
    requireUser(db, 'admin');
    const customers = db.users
      .filter((u) => u.role === 'customer')
      .sort(byNewest)
      .map((u) => ({ ...publicUser(u), orderCount: db.orders.filter((o) => o.customerId === u.id).length }));
    return { customers };
  },

  async setUserActive(id, isActive) {
    await delay();
    const db = readDb();
    const admin = requireUser(db, 'admin');
    if (id === admin.id) fail(400, "You can't deactivate your own account");
    const user = db.users.find((u) => u.id === id);
    if (!user) fail(404, 'User not found');
    user.isActive = Boolean(isActive);
    writeDb(db);
    return { user: publicUser(user) };
  },

  async listCategories() {
    await delay();
    const db = readDb();
    requireUser(db, 'admin');
    const categories = db.categories
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({ ...c, productCount: db.products.filter((p) => p.categoryId === c.id).length }));
    return { categories };
  },

  async saveCategory(id, { name, description }) {
    await delay();
    const db = readDb();
    requireUser(db, 'admin');
    const cleanName = (name || '').trim();
    if (cleanName.length < 2) fail(400, 'Validation failed', [{ field: 'name', message: 'Name must be at least 2 characters' }]);
    const clash = db.categories.find((c) => c.name.toLowerCase() === cleanName.toLowerCase() && c.id !== id);
    if (clash) fail(409, 'A category with this name already exists');
    let category;
    if (id) {
      category = db.categories.find((c) => c.id === id);
      if (!category) fail(404, 'Category not found');
      Object.assign(category, { name: cleanName, description: (description || '').trim() });
    } else {
      category = { id: newId('c'), name: cleanName, description: (description || '').trim(), createdAt: new Date().toISOString() };
      db.categories.push(category);
    }
    writeDb(db);
    return { category };
  },

  async deleteCategory(id) {
    await delay();
    const db = readDb();
    requireUser(db, 'admin');
    if (db.products.some((p) => p.categoryId === id)) {
      fail(409, 'This category still has products. Move them to another category first.');
    }
    db.categories = db.categories.filter((c) => c.id !== id);
    writeDb(db);
    return {};
  },
};

export const getAdminStats = async () => (USE_MOCKS ? mock.stats() : unwrap(await apiClient.get('/admin/stats')));

export const getVendors = async () => (USE_MOCKS ? mock.listVendors() : unwrap(await apiClient.get('/admin/vendors')));

export const setVendorStatus = async (id, status) =>
  USE_MOCKS ? mock.setVendorStatus(id, status) : unwrap(await apiClient.patch(`/admin/vendors/${id}/status`, { status }));

export const getAllProducts = async () =>
  USE_MOCKS ? mock.listProducts() : unwrap(await apiClient.get('/admin/products'));

export const setProductStatus = async (id, status, reason) =>
  USE_MOCKS
    ? mock.setProductStatus(id, status, reason)
    : unwrap(await apiClient.patch(`/admin/products/${id}/status`, { status, reason }));

export const getCustomers = async () =>
  USE_MOCKS ? mock.listCustomers() : unwrap(await apiClient.get('/admin/customers'));

export const setUserActive = async (id, isActive) =>
  USE_MOCKS ? mock.setUserActive(id, isActive) : unwrap(await apiClient.patch(`/admin/users/${id}/active`, { isActive }));

export const getAdminCategories = async () =>
  USE_MOCKS ? mock.listCategories() : unwrap(await apiClient.get('/admin/categories'));

export const saveCategory = async (id, data) => {
  if (USE_MOCKS) return mock.saveCategory(id, data);
  return unwrap(id ? await apiClient.patch(`/admin/categories/${id}`, data) : await apiClient.post('/admin/categories', data));
};

export const deleteCategory = async (id) =>
  USE_MOCKS ? mock.deleteCategory(id) : unwrap(await apiClient.delete(`/admin/categories/${id}`));
