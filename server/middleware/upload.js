const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary } = require('../config/cloudinary');

// Create Cloudinary storage with dynamic folder selection
const createCloudinaryStorage = (folder) => {
  return new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: `rentalx/${folder}`,
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }],
      resource_type: 'image'
    }
  });
};

// Dynamic storage that determines folder based on fieldname
const dynamicStorage = {
  _handleFile: function (req, file, cb) {
    let folder = 'general';
    if (file.fieldname === 'images' || file.fieldname === 'vehicleImages') {
      folder = 'vehicles';
    } else if (file.fieldname === 'profileImage' || file.fieldname === 'licenseImage' || file.fieldname === 'citizenshipImage') {
      folder = 'users';
    } else if (file.fieldname === 'documents') {
      folder = 'documents';
    }
    
    const storage = createCloudinaryStorage(folder);
    storage._handleFile(req, file, cb);
  },
  _removeFile: function (req, file, cb) {
    const storage = createCloudinaryStorage('general');
    storage._removeFile(req, file, cb);
  }
};

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: dynamicStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

module.exports = upload;
