const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const VendorProfile = require('../src/models/VendorProfile');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const slugify = require('../src/utils/slugify');

const createId = () => new mongoose.Types.ObjectId();

test('slugify formats strings into URL-safe lowercase slugs', () => {
    assert.equal(slugify('Tech & Gadgets Store!'), 'tech-gadgets-store');
    assert.equal(slugify('  Audio   Pro 2026  '), 'audio-pro-2026');
    assert.equal(slugify(''), '');
});

test('VendorProfile defaults to pending status and generates slug', async () => {
    const profile = new VendorProfile({
        user: createId(),
        storeName: 'Acme Artisan Goods',
        contactEmail: 'ACME@EXAMPLE.COM',
    });

    await profile.validate();

    assert.equal(profile.status, 'pending');
    assert.equal(profile.slug, 'acme-artisan-goods');
    assert.equal(profile.contactEmail, 'acme@example.com');
});

test('VendorProfile requires user, storeName, and contactEmail', async () => {
    const profile = new VendorProfile({});

    await assert.rejects(
        profile.validate(),
        (error) => {
            assert.ok(error.errors.user);
            assert.ok(error.errors.storeName);
            assert.ok(error.errors.contactEmail);
            return true;
        }
    );
});

test('VendorProfile rejects invalid status values', async () => {
    const profile = new VendorProfile({
        user: createId(),
        storeName: 'Valid Store',
        contactEmail: 'store@example.com',
        status: 'suspended',
    });

    await assert.rejects(
        profile.validate(),
        (error) => error.name === 'ValidationError'
    );
});

test('Category generates slug and defaults to active', async () => {
    const category = new Category({
        name: 'Home & Kitchen',
        description: 'Everyday kitchenware',
    });

    await category.validate();

    assert.equal(category.slug, 'home-kitchen');
    assert.equal(category.isActive, true);
    assert.equal(category.parent, null);
});

test('Category requires name', async () => {
    const category = new Category({});

    await assert.rejects(
        category.validate(),
        (error) => Boolean(error.errors.name)
    );
});

test('Product references vendor, owner, and category with expected defaults', async () => {
    const product = new Product({
        vendor: createId(),
        owner: createId(),
        category: createId(),
        name: 'Wireless Noise-Cancelling Headphones',
        description: 'Over-ear wireless headphones with active noise cancellation.',
        price: 199.99,
        stock: 15,
        images: [{ url: 'https://example.com/headphones.jpg' }],
    });

    await product.validate();

    assert.equal(product.slug, 'wireless-noise-cancelling-headphones');
    assert.equal(product.approvalStatus, 'pending');
    assert.equal(product.isActive, true);
    assert.equal(product.isDeleted, false);
    assert.equal(product.inStock, true);
});

test('Product inStock virtual reflects zero stock', () => {
    const product = new Product({
        vendor: createId(),
        owner: createId(),
        category: createId(),
        name: 'Sold Out Item',
        description: 'A product that currently has zero inventory remaining.',
        price: 49.99,
        stock: 0,
    });

    assert.equal(product.inStock, false);
});

test('Product rejects negative price, negative stock, and invalid approvalStatus', async () => {
    const product = new Product({
        vendor: createId(),
        owner: createId(),
        category: createId(),
        name: 'Invalid Product',
        description: 'Product with invalid numeric and enum fields.',
        price: -10,
        stock: -5,
        approvalStatus: 'archived',
    });

    await assert.rejects(
        product.validate(),
        (error) => {
            assert.ok(error.errors.price);
            assert.ok(error.errors.stock);
            assert.ok(error.errors.approvalStatus);
            return true;
        }
    );
});

test('Product requires vendor, owner, category, name, description, and price', async () => {
    const product = new Product({});

    await assert.rejects(
        product.validate(),
        (error) => {
            assert.ok(error.errors.vendor);
            assert.ok(error.errors.owner);
            assert.ok(error.errors.category);
            assert.ok(error.errors.name);
            assert.ok(error.errors.description);
            assert.ok(error.errors.price);
            return true;
        }
    );
});
