import { beforeEach, describe, expect, it } from 'vitest';
import { resetMockDb } from '../services/mockDb';
import { login } from '../services/authService';
import { getAdminStats, setProductStatus } from '../services/adminService';
import { createProduct, getMyOrders, getMyProduct, getMyProducts, updateOrderStatus } from '../services/vendorService';
import { saveSession } from '../utils/storage';

// These tests check the business rules the screens rely on, using the stand-in data.
const signIn = async (email, password) => {
  const { user, token } = await login({ email, password });
  saveSession(token, user);
  return user;
};

beforeEach(() => {
  localStorage.clear();
  resetMockDb();
});

describe('vendor sign-in rules', () => {
  it('blocks a vendor who is still pending', async () => {
    await expect(login({ email: 'pending@vendora.test', password: 'Vendor@1234' })).rejects.toMatchObject({
      response: { status: 403, data: { message: 'Your vendor account is awaiting admin approval' } },
    });
  });
  it('blocks a rejected vendor', async () => {
    await expect(login({ email: 'rejected@vendora.test', password: 'Vendor@1234' })).rejects.toMatchObject({
      response: { status: 403 },
    });
  });
});

describe('vendors only see their own data', () => {
  it('lists only the signed-in vendor\'s products', async () => {
    const vendor = await signIn('vendor@vendora.test', 'Vendor@1234');
    const { products } = await getMyProducts();
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((p) => p.vendorId === vendor.id)).toBe(true);
  });
  it("can't open another vendor's product", async () => {
    await signIn('vendor@vendora.test', 'Vendor@1234');
    await expect(getMyProduct('p5')).rejects.toMatchObject({ response: { status: 404 } });
  });
  it('lists only the signed-in vendor\'s orders', async () => {
    const vendor = await signIn('greenleaf@vendora.test', 'Vendor@1234');
    const { orders } = await getMyOrders();
    expect(orders.every((o) => o.vendorId === vendor.id)).toBe(true);
  });
});

describe('admin-only actions', () => {
  it('refuses admin statistics to a vendor', async () => {
    await signIn('vendor@vendora.test', 'Vendor@1234');
    await expect(getAdminStats()).rejects.toMatchObject({ response: { status: 403 } });
  });
  it('requires a reason to reject a product', async () => {
    await signIn('admin@vendora.test', 'Admin@1234');
    await expect(setProductStatus('p3', 'rejected', '')).rejects.toMatchObject({ response: { status: 400 } });
  });
});

describe('products and orders', () => {
  it('new products wait for approval', async () => {
    await signIn('vendor@vendora.test', 'Vendor@1234');
    const { product } = await createProduct({ name: 'Jute Tote Bag', price: 549, stock: 10, categoryId: 'c-fashion' });
    expect(product.status).toBe('pending');
  });
  it('orders move forward one step at a time', async () => {
    await signIn('vendor@vendora.test', 'Vendor@1234');
    await expect(updateOrderStatus('o3', 'delivered')).rejects.toMatchObject({ response: { status: 400 } });
    const { order } = await updateOrderStatus('o3', 'processing');
    expect(order.status).toBe('processing');
  });
  it('marks Cash on Delivery as paid once delivered', async () => {
    await signIn('vendor@vendora.test', 'Vendor@1234');
    await updateOrderStatus('o2', 'shipped');
    const { order } = await updateOrderStatus('o2', 'delivered');
    expect(order.paymentStatus).toBe('paid');
  });
});
