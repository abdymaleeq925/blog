import { rateLimit } from 'express-rate-limit';

const isTest = process.env.NODE_ENV === 'test';

const createLimiter = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => isTest,
    message: { message },
  });

/** Login / registration: slows down password guessing. */
export const authLimiter = createLimiter(15 * 60 * 1000, 20, 'Too many attempts, please try again later');

/** Contact form: prevents spam. */
export const messageLimiter = createLimiter(60 * 60 * 1000, 5, 'Too many messages, please try again later');

/** Uploads and PDF proxy: protect disk, memory and bandwidth. */
export const heavyLimiter = createLimiter(15 * 60 * 1000, 60, 'Too many requests, please try again later');
