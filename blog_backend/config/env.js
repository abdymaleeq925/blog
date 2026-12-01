import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_ORIGINS = ['http://localhost:3000', 'https://blog-4wsh.onrender.com'];

const parseList = (value) =>
  (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4444,
  dbUrl: process.env.DB_URL,
  jwtSecret: process.env.JWT_SECRET,
  corsOrigins: parseList(process.env.CORS_ORIGINS).length
    ? parseList(process.env.CORS_ORIGINS)
    : DEFAULT_ORIGINS,
  youtubeApiKey: process.env.YOUTUBE_API_KEY,
};

/**
 * Fails fast when a required variable is missing, so the server never
 * starts with an undefined JWT secret or database URL.
 */
export const assertRequiredEnv = () => {
  const missing = ['DB_URL', 'JWT_SECRET'].filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};
