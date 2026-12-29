const test = require('node:test');
const assert = require('node:assert/strict');
const User = require('../src/models/User');
test('New users have customer role by default', () => {
    const user = new User({
        name: 'Test Customer',
        email: 'customer@example.com',
        password: 'StrongPass123',
    });

    assert.equal(user.role, 'customer');
    assert.equal(user.isActive, true);
    assert.equal(user.vendorStatus, 'not_applicable');
});
test('Vendor accounts automatically receive pending status', async () => {
    const user = new User({
        name: 'Test Vendor',
        email: 'vendor@example.com',
        password: 'StrongPass123',
        role: 'vendor',
    });

    await user.validate();

    assert.equal(user.role, 'vendor');
    assert.equal(user.vendorStatus, 'pending');
});
test('Non-vendor accounts cannot retain vendor status', async () => {
    const user = new User({
        name: 'Test Customer',
        email: 'customer2@example.com',
        password: 'StrongPass123',
        role: 'customer',
        vendorStatus: 'approved',
    });

    await user.validate();

    assert.equal(user.vendorStatus, 'not_applicable');
});
test('Email is automatically converted to lowercase', () => {
    const user = new User({
        name: 'Test Customer',
        email: 'CUSTOMER@EXAMPLE.COM',
        password: 'StrongPass123',
    });

    assert.equal(user.email, 'customer@example.com');
});
test('User model rejects invalid roles', async () => {
    const user = new User({
        name: 'Test User',
        email: 'invalidrole@example.com',
        password: 'StrongPass123',
        role: 'superadmin',
    });

    await assert.rejects(
        user.validate(),
        (error) => error.name === 'ValidationError'
    );
});

test('User model requires name, email and password', async () => {
    const user = new User({});

    await assert.rejects(
        user.validate(),
        (error) => {
            assert.ok(error.errors.name);
            assert.ok(error.errors.email);
            assert.ok(error.errors.password);
            return true;
        }
    );
});

test('Password is excluded from normal query results', () => {
    const passwordPath = User.schema.path('password');

    assert.equal(passwordPath.options.select, false);
});
