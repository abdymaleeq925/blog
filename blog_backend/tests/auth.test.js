import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { app, request, startDb, stopDb, clearDb, registerUser, PNG_1X1 } from './helpers.js';

describe('auth', () => {
  before(startDb);
  after(stopDb);
  beforeEach(clearDb);

  it('registers a user and never returns the password hash', async () => {
    const user = await registerUser({ email: 'anna@example.com' });
    assert.ok(user.token);
    assert.equal(user.passwordHash, undefined);

    const profile = await request(app).get('/auth/profile').set('Authorization', user.auth);
    assert.equal(profile.status, 200);
    assert.equal(profile.body.email, 'anna@example.com');
    assert.equal(profile.body.passwordHash, undefined);
  });

  it('rejects a duplicate e-mail with 409', async () => {
    await registerUser({ email: 'dup@example.com' });
    const res = await request(app)
      .post('/auth/registration')
      .send({ fullName: 'Someone', email: 'dup@example.com', password: 'password123' });
    assert.equal(res.status, 409);
  });

  it('rejects short passwords', async () => {
    const res = await request(app)
      .post('/auth/registration')
      .send({ fullName: 'Someone', email: 'short@example.com', password: '123' });
    assert.equal(res.status, 400);
  });

  it('gives the same answer for unknown e-mail and wrong password', async () => {
    await registerUser({ email: 'bob@example.com' });
    const wrongPassword = await request(app).post('/auth/login').send({ email: 'bob@example.com', password: 'nope-nope' });
    const unknownEmail = await request(app).post('/auth/login').send({ email: 'ghost@example.com', password: 'nope-nope' });
    assert.equal(wrongPassword.status, 401);
    assert.equal(unknownEmail.status, 401);
    assert.deepEqual(wrongPassword.body, unknownEmail.body);
  });

  it('logs in with correct credentials', async () => {
    const user = await registerUser({ email: 'carl@example.com' });
    const res = await request(app).post('/auth/login').send({ email: 'carl@example.com', password: user.password });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.passwordHash, undefined);
  });

  it('returns 404 (not a crash) when the token belongs to a deleted user', async () => {
    const user = await registerUser();
    await clearDb();
    const res = await request(app).get('/auth/profile').set('Authorization', user.auth);
    assert.equal(res.status, 404);
  });

  it('rejects requests without a valid token', async () => {
    const res = await request(app).get('/auth/profile').set('Authorization', 'Bearer broken');
    assert.equal(res.status, 401);
  });

  it('stores the avatar in the database and serves it', async () => {
    const res = await request(app)
      .post('/auth/registration')
      .field('fullName', 'Avatar Owner')
      .field('email', 'avatar@example.com')
      .field('password', 'password123')
      .attach('avatar', PNG_1X1, { filename: 'me.png', contentType: 'image/png' });
    assert.equal(res.status, 201);
    assert.match(res.body.avatarUrl, /^\/uploads\/[a-f0-9]{24}$/);

    const image = await request(app).get(res.body.avatarUrl);
    assert.equal(image.status, 200);
    assert.equal(image.headers['content-type'], 'image/png');
  });
});
