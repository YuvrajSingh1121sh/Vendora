const express = require('express');
const authenticate = require('../middlewares/authenticate');
const { upload } = require('../middlewares/upload');
const uploadController = require('../controllers/uploadController');

const router = express.Router();

router.post(
    '/image',
    authenticate,
    upload.single('image'),
    uploadController.uploadSingleImage
);

module.exports = router;
