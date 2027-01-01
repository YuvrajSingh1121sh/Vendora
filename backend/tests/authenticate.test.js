const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const authenticate = require('../src/middlewares/authenticate');

process.env.JWT_SECRET =
    'vendora-test-secret-key-with-at-least-32-characters';

afterEach(() => {
    mock.restoreAll();
});

const TEST_USER_ID = '507f1f77bcf86cd799439011';

const createResponse = () => ({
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
});

const createToken = (overrides = {}, options = {}) => {
    return jwt.sign(
        {
            id: TEST_USER_ID,
            role: 'customer',
            ...overrides,
        },
        process.env.JWT_SECRET,
        options
    );
};

const createUser = (overrides = {}) => ({
    _id: TEST_USER_ID,
    name: 'Test User',
    email: 'test@example.com',
    role: 'customer',
    vendorStatus: 'not_applicable',
    isActive: true,
    ...overrides,
});

test('Authenticate accepts a valid JWT token', async () => {
    const user = createUser();

    mock.method(User, 'findById', async () => user);

    const req = {
        headers: {
            authorization: `Bearer ${createToken()}`,
        },
    };

    const res = createResponse();
    let nextCalled = false;

    await authenticate(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.id, TEST_USER_ID);
    assert.equal(req.user.role, 'customer');
});

test('Authenticate rejects requests without a token', async () => {
    const req = { headers: {} };
    const res = createResponse();

    await authenticate(req, res, () => {
        assert.fail('next should not be called');
    });

    assert.equal(res.statusCode, 401);
    assert.match(res.body.message, /authentication required/i);
});

test('Authenticate rejects an invalid token', async () => {
    const req = {
        headers: {
            authorization: 'Bearer invalid-token',
        },
    };

    const res = createResponse();

    await authenticate(req, res, () => {
        assert.fail('next should not be called');
    });

    assert.equal(res.statusCode, 401);
    assert.match(res.body.message, /invalid or expired/i);
});

test('Authenticate rejects an expired token', async () => {
    const expiredToken = createToken({}, { expiresIn: -1 });

    const req = {
        headers: {
            authorization: `Bearer ${expiredToken}`,
        },
    };

    const res = createResponse();

    await authenticate(req, res, () => {
        assert.fail('next should not be called');
    });

    assert.equal(res.statusCode, 401);
    assert.match(res.body.message, /invalid or expired/i);
});

test('Authenticate rejects tokens for users who no longer exist', async () => {
    mock.method(User, 'findById', async () => null);

    const req = {
        headers: {
            authorization: `Bearer ${createToken()}`,
        },
    };

    const res = createResponse();

    await authenticate(req, res, () => {
        assert.fail('next should not be called');
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, 'User account not found');
});

test('Authenticate rejects deactivated users', async () => {
    mock.method(User, 'findById', async () =>
        createUser({ isActive: false })
    );

    const req = {
        headers: {
            authorization: `Bearer ${createToken()}`,
        },
    };

    const res = createResponse();

    await authenticate(req, res, () => {
        assert.fail('next should not be called');
    });

    assert.equal(res.statusCode, 403);
    assert.equal(res.body.message, 'Your account has been deactivated');
});

test('Authenticate rejects vendors awaiting approval', async () => {
    mock.method(User, 'findById', async () =>
        createUser({
            role: 'vendor',
            vendorStatus: 'pending',
        })
    );

    const req = {
        headers: {
            authorization: `Bearer ${createToken()}`,
        },
    };

    const res = createResponse();

    await authenticate(req, res, () => {
        assert.fail('next should not be called');
    });

    assert.equal(res.statusCode, 403);
    assert.equal(res.body.message, 'Your vendor account is not approved');
});

test('Authenticate allows approved vendors', async () => {
    mock.method(User, 'findById', async () =>
        createUser({
            role: 'vendor',
            vendorStatus: 'approved',
        })
    );

    const req = {
        headers: {
            authorization: `Bearer ${createToken()}`,
        },
    };

    const res = createResponse();
    let nextCalled = false;

    await authenticate(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.role, 'vendor');
    assert.equal(req.user.vendorStatus, 'approved');
});
