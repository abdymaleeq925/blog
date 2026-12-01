import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { app, request, startDb, stopDb, clearDb, registerUser, createPost } from './helpers.js';

describe('posts', () => {
  before(startDb);
  after(stopDb);
  beforeEach(clearDb);

  it('does not leak e-mail or password hash of authors', async () => {
    const author = await registerUser();
    const post = await createPost(author.auth);

    const list = await request(app).get('/posts');
    assert.equal(list.status, 200);
    const listed = list.body.posts[0].user;
    assert.equal(listed.fullName, author.fullName);
    assert.equal(listed.email, undefined);
    assert.equal(listed.passwordHash, undefined);

    const single = await request(app).get(`/post/${post._id}`);
    assert.equal(single.body.user.email, undefined);
    assert.equal(single.body.user.passwordHash, undefined);
  });

  it('returns 404 for unknown or malformed ids', async () => {
    assert.equal((await request(app).get('/post/not-an-id')).status, 404);
    assert.equal((await request(app).get('/post/0123456789abcdef01234567')).status, 404);
  });

  it('forbids editing and deleting someone else’s post', async () => {
    const author = await registerUser();
    const stranger = await registerUser();
    const post = await createPost(author.auth);

    const edit = await request(app)
      .patch(`/post/${post._id}`)
      .set('Authorization', stranger.auth)
      .send({ title: 'Hacked', description: 'x', text: 'hacked!', category: 'Other', imageUrl: post.imageUrl });
    assert.equal(edit.status, 403);

    const del = await request(app).delete(`/post/${post._id}`).set('Authorization', stranger.auth);
    assert.equal(del.status, 403);

    const stillThere = await request(app).get(`/post/${post._id}`);
    assert.equal(stillThere.body.title, 'Quantum news');
  });

  it('lets the author edit and delete their post', async () => {
    const author = await registerUser();
    const post = await createPost(author.auth);

    const edit = await request(app)
      .patch(`/post/${post._id}`)
      .set('Authorization', author.auth)
      .send({ title: 'Updated', description: 'x', text: 'new text', category: 'Other', imageUrl: post.imageUrl });
    assert.equal(edit.status, 200);

    const del = await request(app).delete(`/post/${post._id}`).set('Authorization', author.auth);
    assert.equal(del.status, 200);
    assert.equal((await request(app).get(`/post/${post._id}`)).status, 404);
  });

  it('likes as the token owner, ignoring a forged userId in the body', async () => {
    const author = await registerUser();
    const liker = await registerUser();
    const post = await createPost(author.auth);

    const res = await request(app)
      .patch(`/post/${post._id}/likeToggle`)
      .set('Authorization', liker.auth)
      .send({ userId: author._id, state: true });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.likes.map((like) => like._id), [liker._id]);
  });

  it('counts views only through the view endpoint', async () => {
    const author = await registerUser();
    const post = await createPost(author.auth);

    await request(app).get(`/post/${post._id}`);
    await request(app).get(`/post/${post._id}`);
    const view = await request(app).post(`/post/${post._id}/view`);
    assert.equal(view.body.viewsCount, 1);
  });

  it('allows anonymous shares', async () => {
    const author = await registerUser();
    const post = await createPost(author.auth);
    const res = await request(app).patch(`/post/${post._id}/shareToggle`).send({});
    assert.equal(res.status, 200);
    assert.equal(res.body.anonSharesCount, 1);
  });

  it('rejects posts without a category or uploaded cover', async () => {
    const author = await registerUser();
    const res = await request(app)
      .post('/post/create')
      .set('Authorization', author.auth)
      .send({ title: 'T', description: 'D', text: 'Text', category: '', imageUrl: 'https://evil.example/x.png' });
    assert.equal(res.status, 400);
  });
});

describe('comments', () => {
  before(startDb);
  after(stopDb);
  beforeEach(clearDb);

  const addComment = (postId, auth, text = 'Nice post') =>
    request(app).patch(`/post/${postId}/toggleComment`).set('Authorization', auth).send({ booleanState: true, commentText: text });

  it('persists replies at every nesting level', async () => {
    const user = await registerUser();
    const post = await createPost(user.auth);

    const withComment = await addComment(post._id, user.auth);
    const top = withComment.body.comments[0];

    const level1 = await request(app)
      .patch(`/post/${post._id}/comment/${top._id}/replyToggle`)
      .set('Authorization', user.auth)
      .send({ booleanState: true, commentText: 'level 1' });
    assert.equal(level1.status, 200);
    const reply1 = level1.body.comments[0].replies[0];
    assert.equal(reply1.text, 'level 1');

    const level2 = await request(app)
      .patch(`/post/${post._id}/comment/${top._id}/replyToggle`)
      .set('Authorization', user.auth)
      .send({ booleanState: true, commentText: 'level 2', replyId: reply1._id });
    assert.equal(level2.status, 200);

    const level3 = await request(app)
      .patch(`/post/${post._id}/comment/${reply1._id}/replyToggle`)
      .set('Authorization', user.auth)
      .send({ booleanState: true, commentText: 'level 3', replyId: level2.body.comments[0].replies[0].replies[0]._id });
    assert.equal(level3.status, 200);

    const fresh = await request(app).get(`/post/${post._id}`);
    const nested = fresh.body.comments[0].replies[0].replies[0];
    assert.equal(nested.text, 'level 2');
    assert.equal(nested.replies[0].text, 'level 3');
    assert.equal(nested.user.email, undefined);
  });

  it('forbids deleting someone else’s comment or reply', async () => {
    const author = await registerUser();
    const stranger = await registerUser();
    const post = await createPost(author.auth);
    const top = (await addComment(post._id, author.auth)).body.comments[0];

    const delTop = await request(app)
      .patch(`/post/${post._id}/toggleComment`)
      .set('Authorization', stranger.auth)
      .send({ booleanState: false, commentId: top._id });
    assert.equal(delTop.status, 403, JSON.stringify(delTop.body));

    const reply = (
      await request(app)
        .patch(`/post/${post._id}/comment/${top._id}/replyToggle`)
        .set('Authorization', author.auth)
        .send({ booleanState: true, commentText: 'mine' })
    ).body.comments[0].replies[0];

    const delReply = await request(app)
      .patch(`/post/${post._id}/comment/${top._id}/replyToggle`)
      .set('Authorization', stranger.auth)
      .send({ booleanState: false, replyId: reply._id });
    assert.equal(delReply.status, 403);
  });

  it('deletes own reply and its nested replies', async () => {
    const user = await registerUser();
    const post = await createPost(user.auth);
    const top = (await addComment(post._id, user.auth)).body.comments[0];
    const reply = (
      await request(app)
        .patch(`/post/${post._id}/comment/${top._id}/replyToggle`)
        .set('Authorization', user.auth)
        .send({ booleanState: true, commentText: 'to delete' })
    ).body.comments[0].replies[0];

    const res = await request(app)
      .patch(`/post/${post._id}/comment/${top._id}/replyToggle`)
      .set('Authorization', user.auth)
      .send({ booleanState: false, replyId: reply._id });
    assert.equal(res.status, 200);
    assert.equal(res.body.comments[0].replies.length, 0);
  });

  it('rejects empty comments', async () => {
    const user = await registerUser();
    const post = await createPost(user.auth);
    const res = await addComment(post._id, user.auth, '   ');
    assert.equal(res.status, 400);
  });
});
