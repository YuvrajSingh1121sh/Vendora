const { test } = require('node:test');
const assert = require('node:assert/strict');
const authorize = require('../src/middlewares/authorize');
const createResponse = () => {
    const res = {
        statusCode: 200,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.body = data;
            return this;
        },
    };

    return res;
};

test('Authorize allows an admin to access admin routes', () => {
    const req = {
        user: { id: '1', role: 'admin' },
    };

    const res = createResponse();
    let nextCalled = false;

    authorize('admin')(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
});

test('Authorize allows a customer to access customer routes', () => {
    const req = {
        user: { id: '2', role: 'customer' },
    };

    const res = createResponse();
    let nextCalled = false;

    authorize('customer')(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
});

test('Authorize allows a vendor to access vendor routes', () => {
    const req = {
        user: { id: '3', role: 'vendor' },
    };

    const res = createResponse();
    let nextCalled = false;

    authorize('vendor')(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
});

test('Authorize rejects a customer from admin routes', () => {
    const req = {
        user: { id: '2', role: 'customer' },
    };

    const res = createResponse();
    let nextCalled = false;

    authorize('admin')(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
});

test('Authorize rejects a vendor from customer-only routes', () => {
    const req = {
        user: { id: '3', role: 'vendor' },
    };

    const res = createResponse();
    let nextCalled = false;

    authorize('customer')(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
});

test('Authorize rejects requests without an authenticated user', () => {
    const req = {};
    const res = createResponse();
    let nextCalled = false;

    authorize('admin')(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, 'Authentication required');
});
