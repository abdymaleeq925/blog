import mongoose from 'mongoose';

/**
 * Uploaded images are stored in MongoDB so they survive redeploys
 * (the Render filesystem is wiped on every deploy).
 */
const ImageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Image', ImageSchema);
