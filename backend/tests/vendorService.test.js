const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const User = require('../src/models/User');
const VendorProfile = require('../src/models/VendorProfile');
const vendorService = require('../src/services/vendorService');

afterEach(() => {
    mock.restoreAll();
});

const createMockProfile = (overrides = {}) => ({
    _id: 'profile123',
    user: 'user123',
    storeName: 'Acme Store',
    slug: 'acme-store',
    description: 'Quality goods',
    contactEmail: 'acme@example.com',
    status: 'pending',
    rejectionReason: '',
    reviewedBy: null,
    reviewedAt: null,
    address: { city: 'Austin', country: 'USA' },
    save: async function () {
        return this;
    },
    ...overrides,
});

test('getMyProfile returns profile for authenticated vendor', async () => {
    const profile = createMockProfile();
    mock.method(VendorProfile, 'findOne', () => ({
        populate: async () => profile,
    }));

    const result = await vendorService.getMyProfile('user123');
    assert.equal(result._id, 'profile123');
});

test('getMyProfile throws 404 when profile is missing', async () => {
    mock.method(VendorProfile, 'findOne', () => ({
        populate: async () => null,
    }));

    await assert.rejects(vendorService.getMyProfile('user123'), {
        message: 'Vendor profile not found',
        statusCode: 404,
    });
});

test('updateMyProfile updates allowed fields and regenerates slug', async () => {
    const profile = createMockProfile();
    mock.method(VendorProfile, 'findOne', async () => profile);

    const updated = await vendorService.updateMyProfile('user123', {
        storeName: 'Acme Artisan Goods',
        address: { city: 'Seattle' },
    });

    assert.equal(updated.storeName, 'Acme Artisan Goods');
    assert.equal(updated.slug, 'acme-artisan-goods');
    assert.equal(updated.address.city, 'Seattle');
    assert.equal(updated.address.country, 'USA');
});

test('listApplications returns paginated applications filtered by status', async () => {
    const applications = [createMockProfile()];

    mock.method(VendorProfile, 'find', () => ({
        populate: () => ({
            sort: () => ({
                skip: () => ({
                    limit: async () => applications,
                }),
            }),
        }),
    }));
    mock.method(VendorProfile, 'countDocuments', async () => 1);

    const result = await vendorService.listApplications({
        status: 'pending',
        page: 1,
        limit: 10,
    });

    assert.equal(result.applications.length, 1);
    assert.equal(result.pagination.total, 1);
    assert.equal(result.pagination.totalPages, 1);
});

test('approveApplication updates both VendorProfile and User status', async () => {
    const profile = createMockProfile({ status: 'pending' });
    const user = {
        _id: 'user123',
        vendorStatus: 'pending',
        save: async function () {
            return this;
        },
    };

    mock.method(VendorProfile, 'findById', async () => profile);
    mock.method(User, 'findById', async () => user);

    const result = await vendorService.approveApplication('profile123', 'admin123');

    assert.equal(result.status, 'approved');
    assert.equal(result.rejectionReason, '');
    assert.equal(result.reviewedBy, 'admin123');
    assert.ok(result.reviewedAt instanceof Date);
    assert.equal(user.vendorStatus, 'approved');
});

test('approveApplication rejects already-approved application with 400', async () => {
    const profile = createMockProfile({ status: 'approved' });
    mock.method(VendorProfile, 'findById', async () => profile);

    await assert.rejects(
        vendorService.approveApplication('profile123', 'admin123'),
        {
            message: 'Vendor application is already approved',
            statusCode: 400,
        }
    );
});

test('rejectApplication sets rejectionReason and updates User vendorStatus', async () => {
    const profile = createMockProfile({ status: 'pending' });
    const user = {
        _id: 'user123',
        vendorStatus: 'pending',
        save: async function () {
            return this;
        },
    };

    mock.method(VendorProfile, 'findById', async () => profile);
    mock.method(User, 'findById', async () => user);

    const result = await vendorService.rejectApplication(
        'profile123',
        'admin123',
        'Incomplete business license'
    );

    assert.equal(result.status, 'rejected');
    assert.equal(result.rejectionReason, 'Incomplete business license');
    assert.equal(result.reviewedBy, 'admin123');
    assert.equal(user.vendorStatus, 'rejected');
});
