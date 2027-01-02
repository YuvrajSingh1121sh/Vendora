const mongoose = require('mongoose');
const User = require('../models/User');
const VendorProfile = require('../models/VendorProfile');
const slugify = require('../utils/slugify');

const createHttpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const getMyProfile = async (userId) => {
    const profile = await VendorProfile.findOne({ user: userId }).populate(
        'user',
        'name email role vendorStatus isActive'
    );

    if (!profile) {
        throw createHttpError('Vendor profile not found', 404);
    }

    return profile;
};

const updateMyProfile = async (userId, updates) => {
    const profile = await VendorProfile.findOne({ user: userId });

    if (!profile) {
        throw createHttpError('Vendor profile not found', 404);
    }

    const allowedFields = [
        'storeName',
        'description',
        'logo',
        'contactEmail',
        'contactPhone',
        'businessLicense',
    ];

    for (const field of allowedFields) {
        if (updates[field] !== undefined) {
            profile[field] = updates[field];
        }
    }

    if (updates.storeName !== undefined) {
        profile.slug = slugify(updates.storeName);
    }

    if (updates.address !== undefined) {
        profile.address = {
            ...(profile.address ? profile.address.toObject?.() || profile.address : {}),
            ...updates.address,
        };
    }

    try {
        await profile.save();
    } catch (error) {
        if (error.code === 11000) {
            const isSlugConflict =
                Boolean(error.keyPattern?.slug) ||
                Boolean(error.keyValue?.slug) ||
                /slug/i.test(error.message || '');

            throw createHttpError(
                isSlugConflict
                    ? 'A store with this name already exists. Please choose a different store name.'
                    : 'Store profile conflicts with an existing record.',
                409
            );
        }
        throw error;
    }

    return profile;
};

const listApplications = async ({ status, page = 1, limit = 20 }) => {
    const filter = status ? { status } : {};
    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
        VendorProfile.find(filter)
            .populate('user', 'name email role vendorStatus isActive')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        VendorProfile.countDocuments(filter),
    ]);

    return {
        applications,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) || 1,
        },
    };
};

const getApplicationById = async (profileId) => {
    const profile = await VendorProfile.findById(profileId).populate(
        'user',
        'name email role vendorStatus isActive'
    );

    if (!profile) {
        throw createHttpError('Vendor application not found', 404);
    }

    return profile;
};

const reviewApplication = async (profileId, adminId, targetStatus, rejectionReason = '') => {
    const session = await mongoose.startSession();
    let updatedProfile;

    try {
        await session.withTransaction(async () => {
            const profile = await VendorProfile.findById(profileId).session(session);

            if (!profile) {
                throw createHttpError('Vendor application not found', 404);
            }

            if (profile.status === targetStatus) {
                throw createHttpError(`Vendor application is already ${targetStatus}`, 400);
            }

            const user = await User.findById(profile.user).session(session);
            if (!user) {
                throw createHttpError('Associated vendor user not found', 404);
            }

            profile.status = targetStatus;
            profile.rejectionReason = targetStatus === 'rejected' ? rejectionReason : '';
            profile.reviewedBy = adminId;
            profile.reviewedAt = new Date();
            await profile.save({ session });

            user.vendorStatus = targetStatus;
            await user.save({ session });

            updatedProfile = profile;
        });
    } finally {
        await session.endSession();
    }

    return updatedProfile;
};

const approveApplication = async (profileId, adminId) =>
    reviewApplication(profileId, adminId, 'approved');

const rejectApplication = async (profileId, adminId, rejectionReason) =>
    reviewApplication(profileId, adminId, 'rejected', rejectionReason);

module.exports = {
    getMyProfile,
    updateMyProfile,
    listApplications,
    getApplicationById,
    approveApplication,
    rejectApplication,
};
