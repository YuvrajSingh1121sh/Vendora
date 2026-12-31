const mongoose = require('mongoose');
const slugify = require('../utils/slugify');

const productImageSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: [true, 'Image URL is required'],
            trim: true,
        },
        publicId: {
            type: String,
            trim: true,
            default: '',
        },
        alt: {
            type: String,
            trim: true,
            default: '',
        },
    },
    { _id: false }
);

const productSchema = new mongoose.Schema(
    {
        vendor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'VendorProfile',
            required: [true, 'Vendor profile reference is required'],
            index: true,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Owner user reference is required'],
            index: true,
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category reference is required'],
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            minlength: [2, 'Product name must be at least 2 characters'],
            maxlength: [150, 'Product name cannot exceed 150 characters'],
        },
        slug: {
            type: String,
            required: [true, 'Product slug is required'],
            lowercase: true,
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Product description is required'],
            trim: true,
            minlength: [10, 'Description must be at least 10 characters'],
            maxlength: [3000, 'Description cannot exceed 3000 characters'],
        },
        price: {
            type: Number,
            required: [true, 'Product price is required'],
            min: [0, 'Price cannot be negative'],
        },
        compareAtPrice: {
            type: Number,
            min: [0, 'Compare-at price cannot be negative'],
            default: null,
        },
        sku: {
            type: String,
            trim: true,
            default: '',
        },
        stock: {
            type: Number,
            required: [true, 'Stock quantity is required'],
            min: [0, 'Stock cannot be negative'],
            default: 0,
        },
        images: {
            type: [productImageSchema],
            default: [],
        },
        tags: {
            type: [String],
            default: [],
        },
        approvalStatus: {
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
        isActive: {
            type: Boolean,
            default: true,
        },
        isDeleted: {
            type: Boolean,
            default: false,
            index: true,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
        averageRating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        numReviews: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

productSchema.virtual('inStock').get(function () {
    return this.stock > 0;
});

productSchema.index({ vendor: 1, slug: 1 }, { unique: true });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ approvalStatus: 1, isDeleted: 1, isActive: 1, category: 1 });
productSchema.index({ vendor: 1, isDeleted: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

const createReferenceValidationError = (doc, path, message, value) => {
    const error = new mongoose.Error.ValidationError(doc);
    error.addError(
        path,
        new mongoose.Error.ValidatorError({
            path,
            message,
            value,
        })
    );
    error.statusCode = 400;
    return error;
};

// Generate slug from product name when missing.
productSchema.pre('validate', function () {
    if (!this.slug && this.name) {
        this.slug = slugify(this.name);
    }
});

/**
 * Validates that the selected category is active and that the product owner
 * matches the associated VendorProfile user.
 */
productSchema.methods.validateReferences = async function () {
    const Category = mongoose.model('Category');
    const VendorProfile = mongoose.model('VendorProfile');

    if (this.isNew || this.isModified('category')) {
        const category = await Category.findById(this.category);
        if (!category) {
            throw createReferenceValidationError(
                this,
                'category',
                'Selected category does not exist',
                this.category
            );
        }
        if (!category.isActive) {
            throw createReferenceValidationError(
                this,
                'category',
                'Selected category is not active',
                this.category
            );
        }
    }

    if (this.isNew || this.isModified('vendor') || this.isModified('owner')) {
        const vendorProfile = await VendorProfile.findById(this.vendor);
        if (!vendorProfile) {
            throw createReferenceValidationError(
                this,
                'vendor',
                'Associated vendor profile does not exist',
                this.vendor
            );
        }
        if (vendorProfile.user.toString() !== this.owner.toString()) {
            throw createReferenceValidationError(
                this,
                'owner',
                'Product owner must match the associated vendor profile user',
                this.owner
            );
        }
    }
};

productSchema.pre('save', async function () {
    await this.validateReferences();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
