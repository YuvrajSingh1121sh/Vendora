const test = require('node:test');
const assert = require('node:assert/strict');
const {
    registerSchema,
    loginSchema,
} = require('../src/validators/authValidator');

test('Registration accepts valid customer details', () => {
    const result = registerSchema.safeParse({
        body: {
            name: 'Yuvraj Singh',
            email: 'YUVRAJ@example.com',
            password: 'StrongPass123',
        },
    });

    assert.equal(result.success, true);
    assert.equal(result.data.body.email, 'yuvraj@example.com');
});

test('Registration rejects an invalid email', () => {
    const result = registerSchema.safeParse({
        body: {
            name: 'Yuvraj Singh',
            email: 'invalid-email',
            password: 'StrongPass123',
        },
    });

    assert.equal(result.success, false);
});

test('Registration rejects a short password', () => {
    const result = registerSchema.safeParse({
        body: {
            name: 'Yuvraj Singh',
            email: 'yuvraj@example.com',
            password: '123',
        },
    });

    assert.equal(result.success, false);
});

test('Registration rejects a name shorter than 2 characters', () => {
    const result = registerSchema.safeParse({
        body: {
            name: 'A',
            email: 'yuvraj@example.com',
            password: 'StrongPass123',
        },
    });

    assert.equal(result.success, false);
});

test('Login accepts valid credentials', () => {
    const result = loginSchema.safeParse({
        body: {
            email: 'YUVRAJ@example.com',
            password: 'StrongPass123',
        },
    });

    assert.equal(result.success, true);
    assert.equal(result.data.body.email, 'yuvraj@example.com');
});

test('Login rejects an empty password', () => {
    const result = loginSchema.safeParse({
        body: {
            email: 'yuvraj@example.com',
            password: '',
        },
    });

    assert.equal(result.success, false);
});
