import multer from 'multer';

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

/**
 * Files are kept in memory and then saved to MongoDB (see models/Image.js).
 * The MIME type from the client is checked here; the real file signature
 * is checked again in utils/images.js.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const error = new Error('Invalid image format. Only JPG, PNG, GIF, and WebP are allowed.');
      error.status = 400;
      cb(error);
    }
  },
});

export default upload;
