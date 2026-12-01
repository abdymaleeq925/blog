import { Router } from 'express';
import mongoose from 'mongoose';

import checkUser from '../utils/checkUser.js';
import upload from '../config/multer.js';
import Image from '../models/Image.js';
import { saveImage } from '../utils/images.js';
import { handleMulterError } from '../utils/handleMulterError.js';
import { heavyLimiter } from '../utils/rateLimiters.js';

const router = Router();

// Image upload (authenticated)
router.post('/upload', heavyLimiter, checkUser, upload.single('image'), handleMulterError, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image file is required (field "image")' });
    }
    const url = await saveImage(req.file, req.userId);
    return res.status(201).json({ url });
  } catch (error) {
    return next(error);
  }
});

// Serve images stored in MongoDB. Non-ObjectId names fall through to legacy files on disk.
router.get('/uploads/:id', async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return next();
  try {
    const image = await Image.findById(req.params.id).lean();
    if (!image) return res.status(404).json({ message: 'Image not found' });
    // .lean() returns a BSON Binary; .buffer holds the raw bytes.
    const body = Buffer.from(image.data.buffer ?? image.data);
    res.set({
      'Content-Type': image.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    return res.send(body);
  } catch (error) {
    return next(error);
  }
});

export default router;
