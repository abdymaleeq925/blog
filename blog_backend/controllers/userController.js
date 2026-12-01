import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import User from '../models/User.js';
import { saveImage } from '../utils/images.js';

const TOKEN_TTL = '7d';

const signToken = (userId) => jwt.sign({ _id: userId }, process.env.JWT_SECRET, { expiresIn: TOKEN_TTL });

const toPublicUser = (user) => {
  const { passwordHash, __v, ...userData } = user.toObject ? user.toObject() : user;
  return userData;
};

export const login = async (request, response) => {
  try {
    const user = await User.findOne({ email: request.body.email }).select('+passwordHash');
    // Same answer for unknown e-mail and wrong password, so accounts cannot be enumerated.
    const isPasswordValid = user ? await bcrypt.compare(request.body.password, user.passwordHash) : false;

    if (!isPasswordValid) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    return response.status(200).json({ ...toPublicUser(user), token: signToken(user._id) });
  } catch (error) {
    console.error('Login error:', error);
    return response.status(500).json({ message: 'Authentication failed' });
  }
};

export const registration = async (request, response) => {
  try {
    const exists = await User.exists({ email: request.body.email });
    if (exists) {
      return response.status(409).json({ message: 'An account with this e-mail already exists' });
    }

    const avatarUrl = request.file ? await saveImage(request.file) : null;
    const passwordHash = await bcrypt.hash(request.body.password, 12);

    const user = await User.create({
      email: request.body.email,
      fullName: request.body.fullName,
      passwordHash,
      avatarUrl,
    });

    return response.status(201).json({ ...toPublicUser(user), token: signToken(user._id) });
  } catch (error) {
    if (error.status === 400) {
      return response.status(400).json({ message: error.message });
    }
    console.error('Registration error:', error);
    return response.status(500).json({ message: 'Registration failed' });
  }
};

export const profile = async (request, response) => {
  try {
    const user = await User.findById(request.userId);
    if (!user) {
      return response.status(404).json({ message: 'User not found' });
    }
    return response.json(toPublicUser(user));
  } catch (error) {
    console.error('Profile error:', error);
    return response.status(500).json({ message: 'Failed to load profile' });
  }
};

export const publicProfile = async (request, response) => {
  try {
    const user = await User.findById(request.params.userId).select('fullName avatarUrl createdAt');
    if (!user) {
      return response.status(404).json({ message: 'User not found' });
    }
    return response.json(user);
  } catch {
    return response.status(404).json({ message: 'User not found' });
  }
};
