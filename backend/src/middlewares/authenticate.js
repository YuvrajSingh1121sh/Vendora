const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please provide a valid token.',
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token is missing',
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Validate the token payload before querying MongoDB.
        if (
            !decoded ||
            typeof decoded !== 'object' ||
            typeof decoded.id !== 'string' ||
            !/^[a-fA-F0-9]{24}$/.test(decoded.id)
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token payload',
            });
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User account not found',
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated',
            });
        }

        if (
            user.role === 'vendor' &&
            user.vendorStatus !== 'approved'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Your vendor account is not approved',
            });
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            vendorStatus: user.vendorStatus,
        };

        next();
    } catch (error) {
        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired authentication token',
            });
        }

        next(error);
    }
};

module.exports = authenticate;
