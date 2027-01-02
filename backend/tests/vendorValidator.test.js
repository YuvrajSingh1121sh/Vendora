const test = require('node:test');
const assert = require('node:assert/strict');
const {
    updateVendorProfileSchema,
    listApplicationsSchema,
    applicationIdParamSchema,
    rejectApplicationSchema,
} = require('../src/validators/vendorValidator');

const validObjectId = '507f1f77bcf86cd799439011';

test('updateVendorProfileSchema accepts valid partial profile updates', () => {
    const result = updateVendorProfileSchema.safeParse({
        body: {
            storeName: 'Artisan Crafts',
            contactEmail: 'STORE@ARTISAN.COM',
            address: { city: 'Bengaluru', country: 'India' },
        },
    });

    assert.equal(result.success, true);
    assert.equal(result.data.body.contactEmail, 'store@artisan.com');
    assert.equal(result.data.body.address.city, 'Bengaluru');
});

test('updateVendorProfileSchema rejects empty update body', () => {
    const result = updateVendorProfileSchema.safeParse({
        body: {},
    });

    assert.equal(result.success, false);
});

test('listApplicationsSchema applies default pagination and validates status', () => {
    const defaultResult = listApplicationsSchema.safeParse({ query: {} });
    assert.equal(defaultResult.success, true);
    assert.equal(defaultResult.data.query.page, 1);
    assert.equal(defaultResult.data.query.limit, 20);

    const invalidStatus = listApplicationsSchema.safeParse({
        query: { status: 'archived' },
    });
    assert.equal(invalidStatus.success, false);
});

test('applicationIdParamSchema validates ObjectId format', () => {
    assert.equal(
        applicationIdParamSchema.safeParse({ params: { id: validObjectId } }).success,
        true
    );
    assert.equal(
        applicationIdParamSchema.safeParse({ params: { id: 'not-an-id' } }).success,
        false
    );
});

test('rejectApplicationSchema requires a rejectionReason of at least 5 characters', () => {
    const valid = rejectApplicationSchema.safeParse({
        params: { id: validObjectId },
        body: { rejectionReason: 'Missing valid business license document' },
    });
    assert.equal(valid.success, true);

    const tooShort = rejectApplicationSchema.safeParse({
        params: { id: validObjectId },
        body: { rejectionReason: 'No' },
    });
    assert.equal(tooShort.success, false);
});
