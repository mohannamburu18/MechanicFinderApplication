const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');

// @desc    Upload image (tries Cloudinary, falls back to local URL)
// @route   POST /api/upload
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    // If Cloudinary is configured, upload there
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'mechafind',
        });
        fs.unlinkSync(req.file.path); // cleanup local file
        return res.json({
          success: true,
          url: result.secure_url,
          public_id: result.public_id,
        });
      } catch (cloudErr) {
        console.warn('Cloudinary upload failed, falling back to local:', cloudErr.message);
      }
    }

    // Local fallback
    const host = `${req.protocol}://${req.get('host')}`;
    res.json({
      success: true,
      url: `${host}/uploads/${req.file.filename}`,
      public_id: req.file.filename,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
