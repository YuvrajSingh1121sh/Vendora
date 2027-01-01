const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { cloudinary } = require('../src/config/cloudinary');
const uploadService = require('../src/services/uploadService');
const { imageFileFilter } = require('../src/middlewares/upload');

const originalEnv = {
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
};

afterEach(() => {
    mock.restoreAll();
    for (const [key, value] of Object.entries(originalEnv)) {
        if (value === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = value;
        }
    }
});

test('uploadImage uploads buffer to Cloudinary when configured', async () => {
    process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
    process.env.CLOUDINARY_API_KEY = 'demo-key';
    process.env.CLOUDINARY_API_SECRET = 'demo-secret';

    mock.method(cloudinary.uploader, 'upload_stream', (options, callback) => {
        assert.equal(options.folder, 'vendora/products');
        const stream = new EventEmitter();
        stream.end = (buffer) => {
            assert.ok(Buffer.isBuffer(buffer));
            callback(null, {
                secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/product.jpg',
                public_id: 'vendora/products/abc123',
            });
        };
        return stream;
    });

    const result = await uploadService.uploadImage({
        file: { buffer: Buffer.from('fake-image-bytes') },
        folder: 'vendora/products',
    });

    assert.equal(result.source, 'cloudinary');
    assert.equal(
        result.url,
        'https://res.cloudinary.com/demo/image/upload/v1/product.jpg'
    );
    assert.equal(result.publicId, 'vendora/products/abc123');
});

test('uploadImage falls back to imageUrl when Cloudinary is not configured', async () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    const result = await uploadService.uploadImage({
        file: { buffer: Buffer.from('fake-image-bytes') },
        imageUrl: 'https://cdn.example.com/fallback.png',
    });

    assert.equal(result.source, 'url_fallback');
    assert.equal(result.url, 'https://cdn.example.com/fallback.png');
    assert.equal(result.publicId, '');
});

test('uploadImage accepts direct HTTP/HTTPS URL without file', async () => {
    const result = await uploadService.uploadImage({
        imageUrl: 'https://cdn.example.com/product.webp',
    });

    assert.equal(result.source, 'url_fallback');
    assert.equal(result.url, 'https://cdn.example.com/product.webp');
});

test('uploadImage rejects invalid URLs and missing inputs', async () => {
    await assert.rejects(
        uploadService.uploadImage({ imageUrl: 'not-a-valid-url' }),
        { statusCode: 400 }
    );

    await assert.rejects(uploadService.uploadImage({}), { statusCode: 400 });
});

test('imageFileFilter allows supported image MIME types and rejects others', () => {
    imageFileFilter({}, { mimetype: 'image/png' }, (err, accepted) => {
        assert.equal(err, null);
        assert.equal(accepted, true);
    });

    imageFileFilter({}, { mimetype: 'application/pdf' }, (err, accepted) => {
        assert.equal(err.statusCode, 400);
        assert.equal(accepted, false);
    });
});
