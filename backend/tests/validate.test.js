const test = require('node:test');
const assert = require('node:assert/strict');
const validate = require('../src/middlewares/validate');
const { loginSchema } = require('../src/validators/authValidator');
const runMiddleware = (schema, body) => {
    const req = {
        body,
        params: {},
        query: {},
    };

    const res = {
        statusCode: 200,
        response: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.response = data;
            return this;
        },
    };

    let nextCalled = false;

    validate(schema)(req, res, () => {
        nextCalled = true;
    });

    return { req, res, nextCalled };
};

test('Middleware accepts valid login data', () => {
    const { req, nextCalled } = runMiddleware(loginSchema, {
        email: 'USER@example.com',
        password: 'StrongPass123',
    });

    assert.equal(nextCalled, true);
    assert.equal(req.validated.body.email, 'user@example.com');
});

test('Middleware rejects invalid login data', () => {
    const { res, nextCalled } = runMiddleware(loginSchema, {
        email: 'invalid-email',
        password: '',
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 400);
    assert.equal(res.response.success, false);
    assert.equal(res.response.message, 'Validation failed');
    assert.ok(res.response.errors.length > 0);
});
