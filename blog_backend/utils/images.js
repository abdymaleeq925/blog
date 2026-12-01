import Image from '../models/Image.js';

/**
 * Detects the real image type from the first bytes of the file,
 * so a renamed script or HTML file cannot be stored as an "image".
 */
export const detectImageType = (buffer) => {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png';
  }
  const head = buffer.subarray(0, 6).toString('ascii');
  if (head === 'GIF87a' || head === 'GIF89a') return 'image/gif';
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp';
  }
  return null;
};

/**
 * Saves an uploaded multer file to MongoDB and returns its public URL path.
 * Throws a 400 error when the content is not a supported image.
 */
export const saveImage = async (file, owner = null) => {
  const contentType = detectImageType(file?.buffer);
  if (!contentType) {
    const error = new Error('File content is not a valid JPG, PNG, GIF or WebP image');
    error.status = 400;
    throw error;
  }
  const image = await Image.create({
    data: file.buffer,
    contentType,
    size: file.size,
    owner,
  });
  return `/uploads/${image._id}`;
};
