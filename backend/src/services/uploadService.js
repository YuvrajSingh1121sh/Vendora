const {
    cloudinary,
    isCloudinaryConfigured,
    configureCloudinary,
} = require('../config/cloudinary');

const isValidHttpUrl = (value) => {
    if (!value || typeof value !== 'string') {
        return false;
    }

    try {
        const parsed = new URL(value.trim());
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
};

const uploadBufferToCloudinary = (buffer, folder = 'vendora') => {
    configureCloudinary();

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
            },
            (error, result) => {
                if (error) {
                    const uploadError = new Error(
                        `Cloudinary upload failed: ${error.message}`
                    );
                    uploadError.statusCode = 502;
                    return reject(uploadError);
                }

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id,
                    source: 'cloudinary',
                });
            }
        );

        stream.end(buffer);
    });
};

/**
 * Uploads an image buffer to Cloudinary when configured, or falls back to a validated URL.
 */
const uploadImage = async ({ file, imageUrl, folder = 'vendora' }) => {
    if (file && file.buffer) {
        if (isCloudinaryConfigured()) {
            try {
                return await uploadBufferToCloudinary(file.buffer, folder);
            } catch (error) {
                if (isValidHttpUrl(imageUrl)) {
                    return {
                        url: imageUrl.trim(),
                        publicId: '',
                        source: 'url_fallback',
                    };
                }
                throw error;
            }
        }

        if (isValidHttpUrl(imageUrl)) {
            return {
                url: imageUrl.trim(),
                publicId: '',
                source: 'url_fallback',
            };
        }

        const error = new Error(
            'Cloudinary is not configured and no valid fallback imageUrl was provided'
        );
        error.statusCode = 503;
        throw error;
    }

    if (imageUrl !== undefined && imageUrl !== null && imageUrl !== '') {
        if (!isValidHttpUrl(imageUrl)) {
            const error = new Error('Please provide a valid HTTP/HTTPS image URL');
            error.statusCode = 400;
            throw error;
        }

        return {
            url: imageUrl.trim(),
            publicId: '',
            source: 'url_fallback',
        };
    }

    const error = new Error('Please provide an image file or a valid image URL');
    error.statusCode = 400;
    throw error;
};

/**
 * Processes an array of uploaded files and/or fallback image URLs.
 */
const uploadImages = async ({
    files = [],
    imageUrls = [],
    folder = 'vendora',
}) => {
    const results = [];

    for (let i = 0; i < files.length; i += 1) {
        const uploaded = await uploadImage({
            file: files[i],
            imageUrl: imageUrls[i],
            folder,
        });
        results.push(uploaded);
    }

    for (let i = files.length; i < imageUrls.length; i += 1) {
        if (imageUrls[i]) {
            const uploaded = await uploadImage({
                imageUrl: imageUrls[i],
                folder,
            });
            results.push(uploaded);
        }
    }

    return results;
};

const deleteImage = async (publicId) => {
    if (!publicId || !isCloudinaryConfigured()) {
        return { deleted: false, reason: 'skipped' };
    }

    configureCloudinary();
    await cloudinary.uploader.destroy(publicId);
    return { deleted: true };
};

module.exports = {
    uploadImage,
    uploadImages,
    deleteImage,
    isValidHttpUrl,
};
