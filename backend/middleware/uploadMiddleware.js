const fs = require('fs');
const path = require('path');

let multer;

try {
  multer = require('multer');
} catch (error) {
  multer = null;
}

const uploadRoot = path.join(__dirname, '..', 'uploads');
const propertyImageDir = path.join(uploadRoot, 'property-images');
const virtualTourDir = path.join(uploadRoot, 'virtual-tour');
const paymentProofDir = path.join(uploadRoot, 'payment-proofs');

fs.mkdirSync(propertyImageDir, { recursive: true });
fs.mkdirSync(virtualTourDir, { recursive: true });
fs.mkdirSync(paymentProofDir, { recursive: true });

const missingMulter = (req, res) => {
  res.status(500).json({ message: 'Multer is not installed. Run npm run setup first.' });
};

if (!multer) {
  module.exports = {
    uploadPropertyImages: missingMulter,
    uploadVirtualTourImages: missingMulter,
    uploadPaymentProof: missingMulter
  };
  return;
}

const imageFileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image files are allowed.'));
  }

  cb(null, true);
};

const paymentProofFilter = (req, file, cb) => {
  const isImage = file.mimetype.startsWith('image/');
  const isPdf = file.mimetype === 'application/pdf';

  if (!isImage && !isPdf) {
    return cb(new Error('Only image or PDF files are allowed.'));
  }

  cb(null, true);
};

const createStorage = (folder) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, folder);
    },
    filename: (req, file, cb) => {
      const extension = path.extname(file.originalname).toLowerCase();
      const fileName = `${Date.now()}-${Math.round(Math.random() * 100000)}${extension}`;
      cb(null, fileName);
    }
  });
};

const propertyImageUpload = multer({
  storage: createStorage(propertyImageDir),
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).array('images', 5);

const virtualTourUpload = multer({
  storage: createStorage(virtualTourDir),
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).array('tourImages', 10);

const paymentProofUpload = multer({
  storage: createStorage(paymentProofDir),
  fileFilter: paymentProofFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).single('paymentProof');

const runUpload = (upload) => {
  return (req, res, next) => {
    upload(req, res, (error) => {
      if (error) {
        return res.status(400).json({ message: error.message });
      }

      next();
    });
  };
};

module.exports = {
  uploadPropertyImages: runUpload(propertyImageUpload),
  uploadVirtualTourImages: runUpload(virtualTourUpload),
  uploadPaymentProof: runUpload(paymentProofUpload)
};
