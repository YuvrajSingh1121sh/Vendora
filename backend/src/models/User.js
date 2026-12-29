const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: 2,
            maxlength: 60,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 8,
            select: false,
        },
        role: {
            type: String,
            enum: ['customer', 'vendor', 'admin'],
            default: 'customer',
            required: true,
        },
        vendorStatus: {
            type: String,
            enum: ['not_applicable', 'pending', 'approved', 'rejected'],
            default: 'not_applicable',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Automatically assign pending status to newly created vendors.
userSchema.pre('validate', function () {
    if (this.role === 'vendor' && this.vendorStatus === 'not_applicable') {
        this.vendorStatus = 'pending';
    }
    if (this.role !== 'vendor') {
        this.vendorStatus = 'not_applicable';
    }
});
// Hash password before saving.
userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});
// Compare entered password with stored hash.
userSchema.methods.comparePassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};
const User = mongoose.model('User', userSchema);
module.exports = User;