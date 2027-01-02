const multer = require('multer');

const ALLOWED_IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const imageFileFilter = (req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
        const error = new Error(
            'Invalid image format. Allowed formats: JPEG, PNG, WebP, GIF.'
        );
        error.statusCode = 400;
        return cb(error, false);
    }

    cb(null, true);
};

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE_BYTES,
    },
    fileFilter: imageFileFilter,
});

module.exports = {
    upload,
    imageFileFilter,
    ALLOWED_IMAGE_MIME_TYPES,
    MAX_FILE_SIZE_BYTES,
};
