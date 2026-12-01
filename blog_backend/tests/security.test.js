import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { app, request, startDb, stopDb, clearDb, registerUser } from './helpers.js';
import { isPrivateAddress, safeFetch } from '../utils/safeFetch.js';
import { detectImageType } from '../utils/images.js';

describe('PDF proxy SSRF protection', () => {
  it('detects private and loopback addresses', () => {
    for (const address of ['127.0.0.1', '10.1.2.3', '192.168.0.10', '172.20.0.1', '169.254.169.254', '::1', '::ffff:127.0.0.1', 'fd00::1']) {
      assert.equal(isPrivateAddress(address), true, address);
    }
    for (const address of ['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111']) {
      assert.equal(isPrivateAddress(address), false, address);
    }
  });

  it('refuses internal hosts and non-http protocols', async () => {
    await assert.rejects(safeFetch('http://127.0.0.1:4444/'), { status: 400 });
    await assert.rejects(safeFetch('http://localhost:27017/'), { status: 400 });
    await assert.rejects(safeFetch('http://169.254.169.254/latest/meta-data/'), { status: 400 });
    await assert.rejects(safeFetch('file:///etc/passwd'), { status: 400 });
  });

  it('answers 400 through the route for internal URLs', async () => {
    const res = await request(app).get('/proxy/pdf').query({ url: 'http://127.0.0.1:4444/' });
    assert.equal(res.status, 400);
  });
});

describe('uploads', () => {
  before(startDb);
  after(stopDb);
  beforeEach(clearDb);

  it('detects real image signatures', () => {
    assert.equal(detectImageType(Buffer.from('<script>alert(1)</script>')), null);
    assert.equal(detectImageType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), 'image/jpeg');
  });

  it('rejects a script disguised as PNG', async () => {
    const user = await registerUser();
    const res = await request(app)
      .post('/upload')
      .set('Authorization', user.auth)
      .attach('image', Buffer.from('<html><script>alert(1)</script></html>'), { filename: 'x.png', contentType: 'image/png' });
    assert.equal(res.status, 400);
  });

  it('answers 400 when no file is sent', async () => {
    const user = await registerUser();
    const res = await request(app).post('/upload').set('Authorization', user.auth);
    assert.equal(res.status, 400);
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/upload');
    assert.equal(res.status, 401);
  });
});

describe('messages', () => {
  before(startDb);
  after(stopDb);

  it('validates the contact form', async () => {
    const bad = await request(app).post('/messages').send({ firstName: 'A', lastName: 'B', email: 'not-an-email', message: 'Hi' });
    assert.equal(bad.status, 400);

    const good = await request(app)
      .post('/messages')
      .send({ firstName: 'A', lastName: 'B', email: 'a@example.com', phoneNumber: '', message: 'Hello!' });
    assert.equal(good.status, 201);
  });
});

describe('http hardening', () => {
  it('sends security headers and allows cross-origin images', async () => {
    const res = await request(app).get('/');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['cross-origin-resource-policy'], 'cross-origin');
  });

  it('returns JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/definitely-missing');
    assert.equal(res.status, 404);
  });
});
