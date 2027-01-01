const test = require('node:test');
const assert = require('node:assert/strict');
// Configure the test secret before loading the application.
process.env.JWT_SECRET = 'vendora-test-secret-key-for-authentication-123456';

const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');

test('GET /api/auth/me rejects requests without a token', async () => {
    const response = await request(app)
        .get('/api/auth/me');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});

test('GET /api/auth/me rejects an invalid token', async () => {
    const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});

test('GET /api/auth/me rejects a token with an invalid payload', async () => {
    const token = jwt.sign(
        { role: 'customer' },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});
