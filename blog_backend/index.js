import mongoose from 'mongoose';

import { env, assertRequiredEnv } from './config/env.js';
import { createApp } from './app.js';

assertRequiredEnv();

try {
  await mongoose.connect(env.dbUrl);
  console.log('✅ MongoDB connected successfully');
} catch (error) {
  console.error('❌ MongoDB connection failed:', error.message);
  process.exit(1);
}

createApp().listen(env.port, () => {
  console.log(`🚀 Server running on port ${env.port}`);
});
