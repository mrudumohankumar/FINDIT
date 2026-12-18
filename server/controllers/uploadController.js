const asyncHandler = require('express-async-handler');
const { cloudinary, configureCloudinary } = require('../config/cloudinary');

configureCloudinary();

// @desc    Upload image(s) to Cloudinary
// @route   POST /api/upload
// @access  Private
exports.uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('No files uploaded');
  }

  const urls = [];
  for (const file of req.files) {
    if (file.path) {
      // multer-storage-cloudinary already uploaded to Cloudinary, file.path is the URL
      urls.push(file.path);
    } else if (file.buffer) {
      // Direct buffer upload
      const b64 = Buffer.from(file.buffer).toString('base64');
      const dataURI = `data:${file.mimetype};base64,${b64}`;
      const result = await cloudinary.uploader.upload(dataURI, {
        folder: 'findit/items',
        resource_type: 'image',
      });
      urls.push(result.secure_url);
    } else {
      urls.push(file.path || file.url);
    }
  }

  res.json({ success: true, images: urls });
});

// @desc    Delete image from Cloudinary
// @route   DELETE /api/upload/:publicId
// @access  Private
exports.deleteImage = asyncHandler(async (req, res) => {
  try {
    const publicId = decodeURIComponent(req.params.publicId);
    await cloudinary.uploader.destroy(publicId);
    res.json({ success: true, message: 'Image deleted' });
  } catch (error) {
    res.status(500);
    throw new Error('Failed to delete image');
  }
});
