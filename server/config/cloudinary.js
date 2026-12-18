const { v2: cloudinary } = require('cloudinary');

const configureCloudinary = () => {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    console.log('Cloudinary configured');
    return true;
  }
  console.warn(
    'Cloudinary credentials not configured. Image uploads will be disabled.',
  );
  return false;
};

module.exports = { cloudinary, configureCloudinary };
