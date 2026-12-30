const uploadService = require('../services/uploadService');

const uploadSingleImage = async (req, res, next) => {
    try {
        const result = await uploadService.uploadImage({
            file: req.file,
            imageUrl: req.body?.imageUrl,
            folder: req.body?.folder || 'vendora',
        });

        res.status(201).json({
            success: true,
            message: 'Image processed successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadSingleImage,
};
