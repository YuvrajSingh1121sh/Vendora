const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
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

const createMockSession = () => {
    const state = {
        committed: false,
        aborted: false,
        ended: false,
    };

    return {
        state,
        withTransaction: async (fn) => {
            try {
                await fn();
                state.committed = true;
            } catch (error) {
                state.aborted = true;
                throw error;
            }
        },
        endSession: async () => {
            state.ended = true;
        },
    };
};

test('updateMyProfile throws 409 Conflict when store slug already exists', async () => {
    const duplicateError = new Error('E11000 duplicate key error collection: vendora.vendorprofiles index: slug_1 dup key: { slug: "acme-artisan-goods" }');
    duplicateError.code = 11000;
    duplicateError.keyPattern = { slug: 1 };

    const profile = createMockProfile({
        save: async () => {
            throw duplicateError;
        },
    });
    mock.method(VendorProfile, 'findOne', async () => profile);

    await assert.rejects(
        vendorService.updateMyProfile('user123', {
            storeName: 'Acme Artisan Goods',
        }),
        {
            message: 'A store with this name already exists. Please choose a different store name.',
            statusCode: 409,
        }
    );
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

test('approveApplication updates both VendorProfile and User status atomically', async () => {
    const session = createMockSession();
    const profile = createMockProfile({ status: 'pending' });
    const user = {
        _id: 'user123',
        vendorStatus: 'pending',
        save: async function (options) {
            assert.equal(options.session, session);
            return this;
        },
    };

    profile.save = async function (options) {
        assert.equal(options.session, session);
        return this;
    };

    mock.method(mongoose, 'startSession', async () => session);
    mock.method(VendorProfile, 'findById', () => ({
        session: async () => profile,
    }));
    mock.method(User, 'findById', () => ({
        session: async () => user,
    }));

    const result = await vendorService.approveApplication('profile123', 'admin123');

    assert.equal(result.status, 'approved');
    assert.equal(result.rejectionReason, '');
    assert.equal(result.reviewedBy, 'admin123');
    assert.ok(result.reviewedAt instanceof Date);
    assert.equal(user.vendorStatus, 'approved');
    assert.equal(session.state.committed, true);
    assert.equal(session.state.aborted, false);
    assert.equal(session.state.ended, true);
});

test('approveApplication rejects already-approved application with 400', async () => {
    const session = createMockSession();
    const profile = createMockProfile({ status: 'approved' });

    mock.method(mongoose, 'startSession', async () => session);
    mock.method(VendorProfile, 'findById', () => ({
        session: async () => profile,
    }));

    await assert.rejects(
        vendorService.approveApplication('profile123', 'admin123'),
        {
            message: 'Vendor application is already approved',
            statusCode: 400,
        }
    );

    assert.equal(session.state.aborted, true);
    assert.equal(session.state.ended, true);
});

test('rejectApplication sets rejectionReason and updates User vendorStatus atomically', async () => {
    const session = createMockSession();
    const profile = createMockProfile({ status: 'pending' });
    const user = {
        _id: 'user123',
        vendorStatus: 'pending',
        save: async function (options) {
            assert.equal(options.session, session);
            return this;
        },
    };

    profile.save = async function (options) {
        assert.equal(options.session, session);
        return this;
    };

    mock.method(mongoose, 'startSession', async () => session);
    mock.method(VendorProfile, 'findById', () => ({
        session: async () => profile,
    }));
    mock.method(User, 'findById', () => ({
        session: async () => user,
    }));

    const result = await vendorService.rejectApplication(
        'profile123',
        'admin123',
        'Incomplete business license'
    );

    assert.equal(result.status, 'rejected');
    assert.equal(result.rejectionReason, 'Incomplete business license');
    assert.equal(result.reviewedBy, 'admin123');
    assert.equal(user.vendorStatus, 'rejected');
    assert.equal(session.state.committed, true);
    assert.equal(session.state.ended, true);
});

test('reviewApplication aborts transaction and ends session when User save fails', async () => {
    const session = createMockSession();
    const profile = createMockProfile({ status: 'pending' });
    const user = {
        _id: 'user123',
        vendorStatus: 'pending',
        save: async () => {
            throw new Error('User persistence failed');
        },
    };

    mock.method(mongoose, 'startSession', async () => session);
    mock.method(VendorProfile, 'findById', () => ({
        session: async () => profile,
    }));
    mock.method(User, 'findById', () => ({
        session: async () => user,
    }));

    await assert.rejects(
        vendorService.approveApplication('profile123', 'admin123'),
        { message: 'User persistence failed' }
    );

    assert.equal(session.state.committed, false);
    assert.equal(session.state.aborted, true);
    assert.equal(session.state.ended, true);
});

test('admin can reverse previously approved or rejected decisions while keeping statuses synced', async () => {
    // 1. Reverse approved -> rejected
    const session1 = createMockSession();
    const approvedProfile = createMockProfile({ status: 'approved' });
    const approvedUser = {
        _id: 'user123',
        vendorStatus: 'approved',
        save: async function () {
            return this;
        },
    };

    mock.method(mongoose, 'startSession', async () => session1);
    mock.method(VendorProfile, 'findById', () => ({
        session: async () => approvedProfile,
    }));
    mock.method(User, 'findById', () => ({
        session: async () => approvedUser,
    }));

    const rejected = await vendorService.rejectApplication(
        'profile123',
        'admin123',
        'Policy violation discovered'
    );
    assert.equal(rejected.status, 'rejected');
    assert.equal(rejected.rejectionReason, 'Policy violation discovered');
    assert.equal(approvedUser.vendorStatus, 'rejected');
    assert.equal(session1.state.committed, true);

    mock.restoreAll();

    // 2. Reverse rejected -> approved
    const session2 = createMockSession();
    const rejectedProfile = createMockProfile({
        status: 'rejected',
        rejectionReason: 'Policy violation discovered',
    });
    const rejectedUser = {
        _id: 'user123',
        vendorStatus: 'rejected',
        save: async function () {
            return this;
        },
    };

    mock.method(mongoose, 'startSession', async () => session2);
    mock.method(VendorProfile, 'findById', () => ({
        session: async () => rejectedProfile,
    }));
    mock.method(User, 'findById', () => ({
        session: async () => rejectedUser,
    }));

    const reapproved = await vendorService.approveApplication('profile123', 'admin123');
    assert.equal(reapproved.status, 'approved');
    assert.equal(reapproved.rejectionReason, '');
    assert.equal(rejectedUser.vendorStatus, 'approved');
    assert.equal(session2.state.committed, true);
});
