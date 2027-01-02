const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');

const {
    registerSchema,
    vendorRegisterSchema,
    loginSchema,
} = require('../validators/authValidator');

const router = express.Router();

// Customer registration
router.post(
    '/register/customer',
    validate(registerSchema),
    authController.registerCustomer
);

// Vendor registration
router.post(
    '/register/vendor',
    validate(vendorRegisterSchema),
    authController.registerVendor
);

// User login
router.post(
    '/login',
    validate(loginSchema),
    authController.login
);

// Get authenticated user's profile
router.get(
    '/me',
    authenticate,
    authController.getMe
);

module.exports = router;
