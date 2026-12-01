import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      // Never returned unless explicitly requested with .select('+passwordHash').
      select: false,
    },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('User', UserSchema);
