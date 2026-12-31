const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const VendorProfile = require('../src/models/VendorProfile');
const authService = require('../src/services/authService');

process.env.JWT_SECRET =
    'vendora-test-secret-key-with-at-least-32-characters';

process.env.JWT_EXPIRES_IN = '1d';

afterEach(() => {
    mock.restoreAll();
});

const createMockUser = (overrides = {}) => ({
    _id: 'user123',
    name: 'Test User',
    email: 'test@example.com',
    role: 'customer',
    vendorStatus: 'not_applicable',
    isActive: true,
    comparePassword: async (password) => password === 'Password123',
    ...overrides,
});

test('Customer registration creates a customer and returns JWT', async () => {
    const user = createMockUser();

    mock.method(User, 'findOne', async () => null);

    mock.method(User, 'create', async (data) => {
        assert.equal(data.role, 'customer');
        return user;
    });

    const result = await authService.registerCustomer({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123',
    });

    assert.equal(result.user.role, 'customer');
    assert.ok(result.token);

    const decoded = jwt.verify(result.token, process.env.JWT_SECRET);

    assert.equal(decoded.id, 'user123');
    assert.equal(decoded.role, 'customer');
});

test('Customer registration rejects duplicate email', async () => {
    mock.method(User, 'findOne', async () => createMockUser());

    await assert.rejects(
        authService.registerCustomer({
            name: 'Test User',
            email: 'test@example.com',
            password: 'Password123',
        }),
        {
            message: 'An account with this email already exists',
            statusCode: 409,
        }
    );
});

test('Vendor registration creates a pending vendor account and VendorProfile', async () => {
    const vendor = createMockUser({
        name: 'Vendor User',
        email: 'vendor@example.com',
        role: 'vendor',
        vendorStatus: 'pending',
    });

    mock.method(User, 'findOne', async () => null);

    mock.method(User, 'create', async (data) => {
        assert.equal(data.role, 'vendor');
        assert.equal(data.vendorStatus, 'pending');
        return vendor;
    });

    mock.method(VendorProfile, 'create', async (data) => {
        assert.equal(data.user, vendor._id);
        assert.equal(data.storeName, "Vendor User's Store");
        assert.equal(data.contactEmail, 'vendor@example.com');
        assert.equal(data.status, 'pending');
        return {
            _id: 'profile123',
            user: data.user,
            storeName: data.storeName,
            slug: 'vendor-users-store',
            contactEmail: data.contactEmail,
            status: data.status,
        };
    });

    const result = await authService.registerVendor({
        name: 'Vendor User',
        email: 'vendor@example.com',
        password: 'Password123',
    });

    assert.equal(result.user.role, 'vendor');
    assert.equal(result.user.vendorStatus, 'pending');
    assert.equal(result.vendorProfile.id, 'profile123');
    assert.equal(result.vendorProfile.storeName, "Vendor User's Store");
    assert.equal(result.vendorProfile.status, 'pending');
    assert.match(result.message, /admin approval/i);
    assert.equal(result.token, undefined);
});

test('Vendor registration uses provided store details and rolls back user on profile failure', async () => {
    const vendor = createMockUser({
        role: 'vendor',
        vendorStatus: 'pending',
    });

    mock.method(User, 'findOne', async () => null);
    mock.method(User, 'create', async () => vendor);

    let deletedFilter = null;
    mock.method(User, 'deleteOne', async (filter) => {
        deletedFilter = filter;
        return { deletedCount: 1 };
    });

    mock.method(VendorProfile, 'create', async () => {
        throw new Error('Duplicate store slug');
    });

    await assert.rejects(
        authService.registerVendor({
            name: 'Vendor User',
            email: 'vendor@example.com',
            password: 'Password123',
            storeName: 'Acme Store',
        }),
        { message: 'Duplicate store slug' }
    );

    assert.deepEqual(deletedFilter, { _id: vendor._id });
});

test('Login accepts valid customer credentials', async () => {
    const user = createMockUser();

    mock.method(User, 'findOne', () => ({
        select: async () => user,
    }));

    const result = await authService.login({
        email: 'test@example.com',
        password: 'Password123',
    });

    assert.equal(result.user.email, 'test@example.com');
    assert.ok(result.token);

    const decoded = jwt.verify(result.token, process.env.JWT_SECRET);

    assert.equal(decoded.id, 'user123');
});

test('Login rejects invalid credentials', async () => {
    const user = createMockUser();

    mock.method(User, 'findOne', () => ({
        select: async () => user,
    }));

    await assert.rejects(
        authService.login({
            email: 'test@example.com',
            password: 'WrongPassword',
        }),
        {
            message: 'Invalid email or password',
            statusCode: 401,
        }
    );
});

test('Login rejects vendors awaiting admin approval', async () => {
    const vendor = createMockUser({
        role: 'vendor',
        vendorStatus: 'pending',
    });

    mock.method(User, 'findOne', () => ({
        select: async () => vendor,
    }));

    await assert.rejects(
        authService.login({
            email: 'vendor@example.com',
            password: 'Password123',
        }),
        {
            message: 'Your vendor account is awaiting admin approval',
            statusCode: 403,
        }
    );
});

test('Login rejects deactivated accounts', async () => {
    const user = createMockUser({
        isActive: false,
    });

    mock.method(User, 'findOne', () => ({
        select: async () => user,
    }));

    await assert.rejects(
        authService.login({
            email: 'test@example.com',
            password: 'Password123',
        }),
        {
            message: 'Your account has been deactivated',
            statusCode: 403,
        }
    );
});
