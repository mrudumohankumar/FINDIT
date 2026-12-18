const express = require('express');
const multer = require('multer');
const { cloudinary, configureCloudinary } = require('../config/cloudinary');
const { uploadImages, deleteImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');

configureCloudinary();

const storage = cloudinary ? multerStorageCloudinary() : multer.memoryStorage();

function multerStorageCloudinary() {
  const { CloudinaryStorage } = require('multer-storage-cloudinary');
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'findit/items',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
    },
  });
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(file.originalname.toLowerCase().match(/\.[0-9a-z]+$/i) ? file.originalname : '');
    const mimetype = allowed.test(file.mimetype);
    if (ext && mimetype) cb(null, true);
    else cb(new Error('Only image files (jpeg, jpg, png, webp) are allowed'));
  },
});

const router = express.Router();

router.post('/', protect, upload.array('images', 5), uploadImages);
router.delete('/:publicId', protect, deleteImage);

module.exports = router;
