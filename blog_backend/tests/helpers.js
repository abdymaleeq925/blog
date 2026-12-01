import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const { createApp } = await import('../app.js');

export const app = createApp();
let mongo;

export const startDb = async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
};

export const stopDb = async () => {
  await mongoose.disconnect();
  await mongo?.stop();
};

export const clearDb = async () => {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

// 1×1 transparent PNG
export const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

let counter = 0;

export const registerUser = async (overrides = {}) => {
  counter += 1;
  const body = {
    fullName: `User ${counter}`,
    email: `user${counter}@example.com`,
    password: 'password123',
    ...overrides,
  };
  const res = await request(app).post('/auth/registration').send(body);
  if (res.status !== 201) throw new Error(`Registration failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { ...res.body, password: body.password, auth: `Bearer ${res.body.token}` };
};

export const uploadImage = async (auth) => {
  const res = await request(app)
    .post('/upload')
    .set('Authorization', auth)
    .attach('image', PNG_1X1, { filename: 'cover.png', contentType: 'image/png' });
  return res.body.url;
};

export const createPost = async (auth, overrides = {}) => {
  const imageUrl = await uploadImage(auth);
  const res = await request(app)
    .post('/post/create')
    .set('Authorization', auth)
    .send({
      title: 'Quantum news',
      description: 'Short description',
      text: '# Heading\n\nSome text',
      category: 'Quantum',
      imageUrl,
      ...overrides,
    });
  if (res.status !== 201) throw new Error(`Create post failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
};

export { request };
