const express = require('express');
const authController = require('../controllers/authController');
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

module.exports = router;
