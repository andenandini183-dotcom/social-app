const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');

let server;
let baseUrl;
let tokenUser1;
let tokenUser2;
let user1Id;
let createdPostId;
let imagePostId;

test.before(async () => {
  await connectDB();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

test('1. Only two MongoDB collections (users and posts) are defined in Mongoose', async () => {
  const modelNames = Object.keys(mongoose.models).sort();
  assert.deepEqual(modelNames, ['Post', 'User']);
});

test('2. Signup creates user, hashes password, and prevents duplicate email', async () => {
  const res1 = await fetch(`${baseUrl}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'Aadil Mogal',
      email: 'aadil@example.com',
      password: 'password123',
    }),
  });
  assert.equal(res1.status, 201);
  const data1 = await res1.json();
  assert.ok(data1.token);
  assert.equal(data1.user.username, 'Aadil Mogal');
  assert.equal(data1.user.email, 'aadil@example.com');
  assert.equal(data1.user.password, undefined);
  tokenUser1 = data1.token;
  user1Id = data1.user.id;

  // Duplicate email should fail with 409
  const dupRes = await fetch(`${baseUrl}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'Duplicate',
      email: 'aadil@example.com',
      password: 'password123',
    }),
  });
  assert.equal(dupRes.status, 409);

  // Create second user
  const res2 = await fetch(`${baseUrl}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'Priya Sharma',
      email: 'priya@example.com',
      password: 'password123',
    }),
  });
  assert.equal(res2.status, 201);
  const data2 = await res2.json();
  tokenUser2 = data2.token;
});

test('3. Login & GET /api/auth/me work and protect unauthenticated access', async () => {
  const unauthRes = await fetch(`${baseUrl}/auth/me`);
  assert.equal(unauthRes.status, 401);

  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'aadil@example.com',
      password: 'password123',
    }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.ok(loginData.token);

  const meRes = await fetch(`${baseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${loginData.token}` },
  });
  assert.equal(meRes.status, 200);
  const meData = await meRes.json();
  assert.equal(meData.user.id, user1Id);
});

test('4. Create text post, image-only post, and reject empty post', async () => {
  // Empty post rejected
  const emptyRes = await fetch(`${baseUrl}/posts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenUser1}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: '   ' }),
  });
  assert.equal(emptyRes.status, 400);

  // Text-only post
  const textRes = await fetch(`${baseUrl}/posts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenUser1}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: 'Hello #TaskPlanet! Excited to be here.' }),
  });
  assert.equal(textRes.status, 201);
  const textData = await textRes.json();
  createdPostId = textData.post._id;
  assert.equal(textData.post.authorUsername, 'Aadil Mogal');

  // Image-only multipart post (1x1 transparent PNG)
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  );
  const form = new FormData();
  form.append('image', new Blob([pngBytes], { type: 'image/png' }), 'test.png');

  const imgRes = await fetch(`${baseUrl}/posts`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenUser2}` },
    body: form,
  });
  assert.equal(imgRes.status, 201);
  const imgData = await imgRes.json();
  imagePostId = imgData.post._id;
  assert.ok(imgData.post.imageUrl.startsWith('/uploads/'));
});

test('5. Feed returns latest posts first and supports like/unlike without duplicates', async () => {
  const feedRes = await fetch(`${baseUrl}/posts`);
  assert.equal(feedRes.status, 200);
  const feedData = await feedRes.json();
  assert.equal(feedData.posts.length, 2);
  assert.equal(feedData.posts[0]._id, imagePostId);

  // Like post as user 2
  const likeRes = await fetch(`${baseUrl}/posts/${createdPostId}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenUser2}` },
  });
  assert.equal(likeRes.status, 200);
  const likeData = await likeRes.json();
  assert.equal(likeData.post.likes.length, 1);

  // Duplicate like prevented
  const dupLikeRes = await fetch(`${baseUrl}/posts/${createdPostId}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenUser2}` },
  });
  assert.equal(dupLikeRes.status, 409);

  // Unlike post
  const unlikeRes = await fetch(`${baseUrl}/posts/${createdPostId}/like`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${tokenUser2}` },
  });
  assert.equal(unlikeRes.status, 200);
  const unlikeData = await unlikeRes.json();
  assert.equal(unlikeData.post.likes.length, 0);
});

test('6. Comments validate empty text, store in post document, and return in chronological order', async () => {
  const emptyComment = await fetch(`${baseUrl}/posts/${createdPostId}/comments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenUser2}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: '   ' }),
  });
  assert.equal(emptyComment.status, 400);

  const c1 = await fetch(`${baseUrl}/posts/${createdPostId}/comments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenUser2}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: 'First comment!' }),
  });
  assert.equal(c1.status, 201);

  const c2 = await fetch(`${baseUrl}/posts/${createdPostId}/comments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenUser1}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: 'Thanks Priya!' }),
  });
  assert.equal(c2.status, 201);

  const getCommentsRes = await fetch(`${baseUrl}/posts/${createdPostId}/comments`);
  assert.equal(getCommentsRes.status, 200);
  const commentsData = await getCommentsRes.json();
  assert.equal(commentsData.comments.length, 2);
  assert.equal(commentsData.comments[0].text, 'First comment!');
  assert.equal(commentsData.comments[1].text, 'Thanks Priya!');
});

test('7. Only author can delete their post, and DB has only users and posts collections', async () => {
  const forbiddenDel = await fetch(`${baseUrl}/posts/${createdPostId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${tokenUser2}` },
  });
  assert.equal(forbiddenDel.status, 403);

  const okDel = await fetch(`${baseUrl}/posts/${createdPostId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${tokenUser1}` },
  });
  assert.equal(okDel.status, 200);

  const collections = await mongoose.connection.db.listCollections().toArray();
  const names = collections.map((c) => c.name).sort();
  assert.deepEqual(names, ['posts', 'users']);
});
