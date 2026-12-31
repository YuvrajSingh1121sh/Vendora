const jwt = require('jsonwebtoken');
const User = require('../models/User');
const VendorProfile = require('../models/VendorProfile');
const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }
    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d',
        }
    );
};

const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    vendorStatus: user.vendorStatus,
    isActive: user.isActive,
});

const registerCustomer = async ({ name, email, password }) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        const error = new Error('An account with this email already exists');
        error.statusCode = 409;
        throw error;
    }

    const user = await User.create({
        name,
        email,
        password,
        role: 'customer',
    });

    const token = generateToken(user);

    return {
        user: formatUser(user),
        token,
    };
};

const formatVendorProfile = (profile) => ({
    id: profile._id,
    user: profile.user,
    storeName: profile.storeName,
    slug: profile.slug,
    contactEmail: profile.contactEmail,
    status: profile.status,
});

const registerVendor = async ({
    name,
    email,
    password,
    storeName,
    description,
    contactEmail,
    contactPhone,
    businessLicense,
}) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        const error = new Error('An account with this email already exists');
        error.statusCode = 409;
        throw error;
    }

    const user = await User.create({
        name,
        email,
        password,
        role: 'vendor',
        vendorStatus: 'pending',
    });

    let vendorProfile;
    try {
        vendorProfile = await VendorProfile.create({
            user: user._id,
            storeName: storeName || `${name}'s Store`,
            contactEmail: contactEmail || email,
            description: description || '',
            contactPhone: contactPhone || '',
            businessLicense: businessLicense || '',
            status: 'pending',
        });
    } catch (error) {
        await User.deleteOne({ _id: user._id });
        throw error;
    }

    return {
        user: formatUser(user),
        vendorProfile: formatVendorProfile(vendorProfile),
        message: 'Vendor registration submitted. Await admin approval before logging in.',
    };
};

const login = async ({ email, password }) => {
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    if (!user.isActive) {
        const error = new Error('Your account has been deactivated');
        error.statusCode = 403;
        throw error;
    }

    if (user.role === 'vendor' && user.vendorStatus !== 'approved') {
        const error = new Error(
            user.vendorStatus === 'rejected'
                ? 'Your vendor application has been rejected'
                : 'Your vendor account is awaiting admin approval'
        );

        error.statusCode = 403;
        throw error;
    }

    const token = generateToken(user);

    return {
        user: formatUser(user),
        token,
    };
};

module.exports = {
    registerCustomer,
    registerVendor,
    login,
};
