import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Keep test data out of the real ./data folder.
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'careerbridge-'));
process.chdir(sandbox);
process.env.JWT_SECRET = 'test-secret';
delete process.env.ANTHROPIC_API_KEY;
delete process.env.KV_REST_API_URL;
delete process.env.UPSTASH_REDIS_REST_URL;

const { Router, handleRequest } = await import('../src/server/http.js');
const { readDb, readUserDb, writeDb } = await import('../src/server/store.js');
const { api } = await import('../src/server/app.js');

const call = (root, method, url, { body, token } = {}) => handleRequest(root, new Request(`http://localhost${url}`, {
  method,
  headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
  body: body === undefined ? undefined : JSON.stringify(body)
}));

test('router: params, mounts, middleware order and 404', async () => {
  const child = Router();
  child.use((req, res, next) => { req.seen = ['child-use']; return next(); });
  child.get('/items/:id', (req, res) => res.json({ id: req.params.id, seen: req.seen }));
  child.post('/', (req, res) => res.status(201).json({ got: req.body }));
  const root = Router();
  root.mount('/api/things', child);

  const a = await call(root, 'GET', '/api/things/items/a%20b');
  assert.equal(a.status, 200);
  assert.deepEqual(await a.json(), { id: 'a b', seen: ['child-use'] });
  const b = await call(root, 'POST', '/api/things/', { body: { x: 1 } });
  assert.equal(b.status, 201);
  assert.deepEqual(await b.json(), { got: { x: 1 } });
  const c = await call(root, 'GET', '/api/nothing');
  assert.equal(c.status, 404);
});

test('router: invalid JSON gives 400 and thrown errors give 500 without leaking details', async () => {
  const root = Router();
  root.post('/boom', () => { throw new Error('secret detail'); });
  const bad = await handleRequest(root, new Request('http://localhost/boom', { method: 'POST', body: '{nope' }));
  assert.equal(bad.status, 400);
  const boom = await call(root, 'POST', '/boom', { body: {} });
  assert.equal(boom.status, 500);
  assert.doesNotMatch(JSON.stringify(await boom.json()), /secret detail/);
});

test('router: server-sent events stream and report a closed connection', async () => {
  const root = Router();
  let aborted = false;
  root.post('/stream', async (req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    res.on('close', () => { if (!res.writableEnded) aborted = true; });
    res.write('event: a\ndata: {"n":1}\n\n');
    res.write('event: b\ndata: {"n":2}\n\n');
    res.end();
  });
  const response = await call(root, 'POST', '/stream', { body: {} });
  assert.equal(response.headers.get('content-type'), 'text/event-stream');
  assert.match(await response.text(), /event: a[\s\S]*event: b/);
  assert.equal(aborted, false);
});

test('store: writes only changed users and supports single-user reads and deletes', async () => {
  const db = await readDb();
  db.users.push({ id: 'u1', email: 'a@x.com' }, { id: 'u2', email: 'b@x.com' });
  await writeDb(db);

  const one = await readUserDb('u1');
  assert.equal(one.users.length, 1);
  one.users[0].profile = { name: 'A' };
  await writeDb(one);
  const all = await readDb();
  assert.equal(all.users.length, 2); // saving one user must not drop the other
  assert.deepEqual(all.users.find((u) => u.id === 'u1').profile, { name: 'A' });

  const partial = await readUserDb('u2');
  partial.users = [];
  await writeDb(partial);
  assert.deepEqual((await readDb()).users.map((u) => u.id), ['u1']);
});

test('api: health and meta', async () => {
  const health = await (await call(api, 'GET', '/api/health')).json();
  assert.equal(health.ok, true);
  assert.equal(health.aiMode, 'demo');
  const meta = await (await call(api, 'GET', '/api/meta')).json();
  assert.ok(meta.translations);
});

test('api: register → profile → plan → task → AI stream → delete', async () => {
  const reg = await call(api, 'POST', '/api/auth/register', { body: { email: 'student@vnuk.edu.vn', password: 'password123' } });
  assert.equal(reg.status, 201);
  const { token } = await reg.json();
  assert.equal((await call(api, 'POST', '/api/auth/register', { body: { email: 'student@vnuk.edu.vn', password: 'password123' } })).status, 409);
  assert.equal((await call(api, 'GET', '/api/plan')).status, 401);
  assert.equal((await call(api, 'GET', '/api/plan', { token })).status, 409); // no profile yet

  const saved = await call(api, 'POST', '/api/profile', { token, body: {
    fullName: 'Demo Student', age: 20, major: 'Information Technology', targetRole: 'Frontend Developer',
    interests: 'web', currentSkills: 'HTML basics', careerGoal: 'internship', jobDescription: 'HTML CSS JavaScript React Git',
    timelineMonths: 1, dailyMinutes: 45
  } });
  assert.equal(saved.status, 200);

  const state = await (await call(api, 'GET', '/api/plan', { token })).json();
  assert.ok(state.tasks.length > 0);
  const taskId = state.tasks[0].id;
  const done = await call(api, 'PATCH', `/api/plan/tasks/${taskId}/complete`, { token });
  assert.equal(done.status, 200);
  assert.equal((await done.json()).task.status, 'completed');

  const marks = await call(api, 'POST', '/api/plan/marks', { token, body: { kind: 'path', id: 'p1-1', done: true } });
  assert.equal(marks.status, 200);

  const stream = await call(api, 'POST', '/api/ai/chat/stream', { token, body: { messages: [{ role: 'user', content: 'JWT là gì?' }], lang: 'vi' } });
  assert.equal(stream.status, 200);
  const text = await stream.text();
  assert.match(text, /event: delta/);
  assert.match(text, /event: done/);

  const login = await call(api, 'POST', '/api/auth/login', { body: { email: 'student@vnuk.edu.vn', password: 'password123' } });
  assert.equal(login.status, 200);
  assert.equal((await call(api, 'POST', '/api/auth/login', { body: { email: 'student@vnuk.edu.vn', password: 'wrong-pass' } })).status, 401);

  assert.equal((await call(api, 'DELETE', '/api/auth/account', { token })).status, 200);
  assert.equal((await call(api, 'GET', '/api/auth/me', { token })).status, 401);
});

test('v6 API: Google sign-in links accounts, technical test replaces ratings, streak follows the device date', async () => {
  process.env.GOOGLE_CLIENT_ID = 'client-123.apps.googleusercontent.com';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
      return new Response(JSON.stringify({ aud: process.env.GOOGLE_CLIENT_ID, iss: 'https://accounts.google.com', sub: 'g-42', email: 'Linh@Gmail.com', email_verified: 'true', exp: String(Math.floor(Date.now() / 1000) + 600), name: 'Linh Tran' }), { status: 200 });
    }
    return realFetch(url);
  };
  try {
    const meta = await (await call(api, 'GET', '/api/meta')).json();
    assert.equal(meta.googleClientId, process.env.GOOGLE_CLIENT_ID);
    const first = await call(api, 'POST', '/api/auth/google', { body: { credential: 'x'.repeat(40) } });
    assert.equal(first.status, 201);
    const { token, user } = await first.json();
    assert.equal(user.email, 'linh@gmail.com');
    assert.equal(user.auth.google, true);
    assert.equal(user.auth.password, false);
    const again = await call(api, 'POST', '/api/auth/google', { body: { credential: 'y'.repeat(40) } });
    assert.equal(again.status, 200, 'the same Google account signs in again');
    const pw = await call(api, 'POST', '/api/auth/login', { body: { email: 'linh@gmail.com', password: 'whatever1' } });
    assert.equal(pw.status, 401);

    const tooSoon = await call(api, 'POST', '/api/profile', { token, body: { fullName: 'Linh', major: 'IT', targetRole: 'Backend Developer', targetHireDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10) } });
    assert.equal(tooSoon.status, 400);
    const saved = await call(api, 'POST', '/api/profile', { token, body: { fullName: 'Linh', major: 'IT', targetRole: 'Backend Developer' } });
    assert.equal(saved.status, 200);
    const state = (await saved.json()).state;
    assert.ok(state.tasks.length >= 29 && state.tasks.length <= 31, 'default plan is one month');
    assert.ok(state.tasks[0].lessonId, 'tasks link to lessons');

    const test1 = await (await call(api, 'GET', '/api/quiz/technical', { token })).json();
    const plan = Object.fromEntries(test1.skills.map((s) => [s.skill, s.questions.map((q) => q.id)]));
    const graded = await call(api, 'POST', '/api/quiz/technical', { token, body: { answers: {}, plan } });
    assert.equal(graded.status, 200);
    const body = await graded.json();
    assert.ok(body.state.analysis.skills.every((s) => s.source === 'test'));
    assert.equal(body.state.streak.current, 1);

    const review = await (await call(api, 'GET', '/api/quiz/topic/git', { token })).json();
    assert.equal(review.questions.length, 20);
    const reviewed = await (await call(api, 'POST', '/api/quiz/topic/git', { token, body: { answers: {}, ids: review.questions.map((q) => q.id) } })).json();
    assert.equal(reviewed.state.marks.quiz.git.attempts, 1);
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.GOOGLE_CLIENT_ID;
  }
});

test('Google sign-in also accepts an access token from the custom button', async () => {
  process.env.GOOGLE_CLIENT_ID = 'client-xyz.apps.googleusercontent.com';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.startsWith('https://oauth2.googleapis.com/tokeninfo?access_token=')) return new Response(JSON.stringify({ aud: process.env.GOOGLE_CLIENT_ID, sub: 'g-77', email: 'mai@gmail.com', email_verified: 'true', expires_in: '3500' }), { status: 200 });
    if (u.startsWith('https://www.googleapis.com/oauth2/v3/userinfo')) return new Response(JSON.stringify({ name: 'Mai', picture: 'https://example.com/p.png' }), { status: 200 });
    return realFetch(url);
  };
  try {
    const res = await call(api, 'POST', '/api/auth/google', { body: { accessToken: 'a'.repeat(40) } });
    assert.equal(res.status, 201);
    const { user } = await res.json();
    assert.equal(user.email, 'mai@gmail.com');
    assert.equal(user.name, 'Mai');
    globalThis.fetch = async (url) => (String(url).includes('tokeninfo') ? new Response(JSON.stringify({ aud: 'someone-else', sub: 'x', email: 'x@gmail.com', email_verified: 'true', expires_in: '3500' }), { status: 200 }) : new Response('{}', { status: 200 }));
    const bad = await call(api, 'POST', '/api/auth/google', { body: { accessToken: 'b'.repeat(40) } });
    assert.equal(bad.status, 401, 'tokens issued to another app are refused');
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.GOOGLE_CLIENT_ID;
  }
});
