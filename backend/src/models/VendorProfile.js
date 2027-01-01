const mongoose = require('mongoose');
const slugify = require('../utils/slugify');

const addressSchema = new mongoose.Schema(
    {
        street: { type: String, trim: true, default: '' },
        city: { type: String, trim: true, default: '' },
        state: { type: String, trim: true, default: '' },
        country: { type: String, trim: true, default: '' },
        postalCode: { type: String, trim: true, default: '' },
    },
    { _id: false }
);

const vendorProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required'],
            unique: true,
        },
        storeName: {
            type: String,
            required: [true, 'Store name is required'],
            trim: true,
            minlength: [2, 'Store name must be at least 2 characters'],
            maxlength: [100, 'Store name cannot exceed 100 characters'],
        },
        slug: {
            type: String,
            required: [true, 'Store slug is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
            default: '',
        },
        logo: {
            type: String,
            trim: true,
            default: '',
        },
        contactEmail: {
            type: String,
            required: [true, 'Contact email is required'],
            lowercase: true,
            trim: true,
        },
        contactPhone: {
            type: String,
            trim: true,
            maxlength: [30, 'Contact phone cannot exceed 30 characters'],
            default: '',
        },
        address: {
            type: addressSchema,
            default: () => ({}),
        },
        businessLicense: {
            type: String,
            trim: true,
            default: '',
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
            required: true,
            index: true,
        },
        rejectionReason: {
            type: String,
            trim: true,
            maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
            default: '',
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        reviewedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Generate slug from storeName when missing.
vendorProfileSchema.pre('validate', function () {
    if (!this.slug && this.storeName) {
        this.slug = slugify(this.storeName);
    }
});

const VendorProfile = mongoose.model('VendorProfile', vendorProfileSchema);

module.exports = VendorProfile;
