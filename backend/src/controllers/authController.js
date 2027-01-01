const authService = require('../services/authService');
const registerCustomer = async (req, res, next) => {
    try {
        const result = await authService.registerCustomer(
            req.validated.body
        );

        res.status(201).json({
            success: true,
            message: 'Customer registered successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const registerVendor = async (req, res, next) => {
    try {
        const result = await authService.registerVendor(
            req.validated.body
        );

        res.status(201).json({
            success: true,
            message: result.message,
            data: {
                user: result.user,
                vendorProfile: result.vendorProfile,
            },
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const result = await authService.login(
            req.validated.body
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

// Get currently authenticated user's profile.
const getMe = async (req, res) => {
    res.status(200).json({
        success: true,
        message: 'User profile fetched successfully',
        data: {
            user: req.user,
        },
    });
};

module.exports = {
    registerCustomer,
    registerVendor,
    login,
    getMe,
};
