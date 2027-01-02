const express = require('express');
const vendorController = require('../controllers/vendorController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const {
    updateVendorProfileSchema,
    listApplicationsSchema,
    applicationIdParamSchema,
    rejectApplicationSchema,
} = require('../validators/vendorValidator');

const router = express.Router();

// Vendor self-service profile routes
router.get(
    '/me',
    authenticate,
    authorize('vendor'),
    vendorController.getMyProfile
);

router.patch(
    '/me',
    authenticate,
    authorize('vendor'),
    validate(updateVendorProfileSchema),
    vendorController.updateMyProfile
);

// Admin vendor application review routes
router.get(
    '/admin/applications',
    authenticate,
    authorize('admin'),
    validate(listApplicationsSchema),
    vendorController.listApplications
);

router.get(
    '/admin/applications/:id',
    authenticate,
    authorize('admin'),
    validate(applicationIdParamSchema),
    vendorController.getApplicationById
);

router.patch(
    '/admin/applications/:id/approve',
    authenticate,
    authorize('admin'),
    validate(applicationIdParamSchema),
    vendorController.approveApplication
);

router.patch(
    '/admin/applications/:id/reject',
    authenticate,
    authorize('admin'),
    validate(rejectApplicationSchema),
    vendorController.rejectApplication
);

module.exports = router;
