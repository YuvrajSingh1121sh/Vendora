/**
 * Converts a string into a URL-friendly lowercase slug.
 * @param {string} value
 * @returns {string}
 */
const slugify = (value) => {
    if (!value || typeof value !== 'string') {
        return '';
    }

    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
};

module.exports = slugify;
