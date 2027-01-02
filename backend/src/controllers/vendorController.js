const vendorService = require('../services/vendorService');

const getMyProfile = async (req, res, next) => {
    try {
        const vendorProfile = await vendorService.getMyProfile(req.user.id);
        res.status(200).json({
            success: true,
            data: { vendorProfile },
        });
    } catch (error) {
        next(error);
    }
};

const updateMyProfile = async (req, res, next) => {
    try {
        const vendorProfile = await vendorService.updateMyProfile(
            req.user.id,
            req.validated.body
        );
        res.status(200).json({
            success: true,
            message: 'Vendor profile updated successfully',
            data: { vendorProfile },
        });
    } catch (error) {
        next(error);
    }
};

const listApplications = async (req, res, next) => {
    try {
        const result = await vendorService.listApplications(
            req.validated.query
        );
        res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const getApplicationById = async (req, res, next) => {
    try {
        const application = await vendorService.getApplicationById(
            req.validated.params.id
        );
        res.status(200).json({
            success: true,
            data: { application },
        });
    } catch (error) {
        next(error);
    }
};

const approveApplication = async (req, res, next) => {
    try {
        const application = await vendorService.approveApplication(
            req.validated.params.id,
            req.user.id
        );
        res.status(200).json({
            success: true,
            message: 'Vendor application approved successfully',
            data: { application },
        });
    } catch (error) {
        next(error);
    }
};

const rejectApplication = async (req, res, next) => {
    try {
        const application = await vendorService.rejectApplication(
            req.validated.params.id,
            req.user.id,
            req.validated.body.rejectionReason
        );
        res.status(200).json({
            success: true,
            message: 'Vendor application rejected',
            data: { application },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    listApplications,
    getApplicationById,
    approveApplication,
    rejectApplication,
};
