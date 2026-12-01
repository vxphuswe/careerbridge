// Data store. Two backends behind one API:
//   • Local development: a JSON file at ./data/db.json (created automatically).
//   • Vercel / production: Upstash Redis over its REST API (set KV_REST_API_URL + KV_REST_API_TOKEN).
// Vercel's filesystem is read-only and not shared between requests, so a file cannot be used there.
//
// Handlers use the same pattern as before: read → change the user objects → writeDb(db).
// writeDb only writes the users that actually changed, so readUserDb(id) (one user) is safe to use.
import fs from 'node:fs';
import path from 'node:path';

const HASH = 'careerbridge:users'; // unchanged so existing Redis data keeps working
const SNAPSHOT = Symbol('snapshot');

const kvUrl = () => String(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const kvToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const useKv = () => Boolean(kvUrl() && kvToken());

function configError() {
  return Object.assign(new Error('The database is not configured. Add an Upstash Redis store to this Vercel project (see README).'), { status: 503, expose: true });
}

// ---------- Redis backend ----------
async function kv(commands, pipeline = false) {
  const response = await fetch(pipeline ? `${kvUrl()}/pipeline` : kvUrl(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${kvToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    cache: 'no-store'
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Redis request failed (${response.status}): ${data?.error || ''}`);
  return data;
}
const redisBackend = {
  async readAll() {
    const { result } = await kv(['HGETALL', HASH]);
    const users = [];
    for (let i = 0; i + 1 < (result || []).length; i += 2) users.push(JSON.parse(result[i + 1]));
    return users;
  },
  async readOne(id) {
    const { result } = await kv(['HGET', HASH, id]);
    return result ? JSON.parse(result) : null;
  },
  async apply(changed, removed) {
    const commands = [...changed.map(([id, json]) => ['HSET', HASH, id, json]), ...removed.map((id) => ['HDEL', HASH, id])];
    const results = await kv(commands, true);
    const failed = results.find((item) => item.error);
    if (failed) throw new Error(`Redis write failed: ${failed.error}`);
  }
};

// ---------- File backend ----------
const dbFile = () => path.join(process.cwd(), 'data', 'db.json');
function readFileDb() {
  const file = dbFile();
  if (!fs.existsSync(file)) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify({ users: [] }, null, 2)); }
  const db = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Array.isArray(db.users) ? db : { ...db, users: [] };
}
const fileBackend = {
  async readAll() { return readFileDb().users; },
  async readOne(id) { return readFileDb().users.find((user) => user.id === id) || null; },
  async apply(changed, removed) {
    const db = readFileDb();
    const byId = new Map(db.users.map((user) => [user.id, user]));
    for (const id of removed) byId.delete(id);
    for (const [id, json] of changed) byId.set(id, JSON.parse(json));
    db.users = [...byId.values()];
    const file = dbFile();
    const tmp = `${file}.tmp`; // write to a temporary file first so a crash never leaves half a JSON file
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, file);
  }
};

function backend() {
  if (useKv()) return redisBackend;
  if (process.env.VERCEL) throw configError();
  return fileBackend;
}

function wrap(users) {
  const db = { users };
  const snapshot = new Map(users.map((user) => [user.id, JSON.stringify(user)]));
  Object.defineProperty(db, SNAPSHOT, { value: snapshot, enumerable: false, writable: true });
  return db;
}

/** All users. Needed for register / login / password reset, which look accounts up by email. */
export async function readDb() { return wrap(await backend().readAll()); }

/** Only one user, for requests that already know who is signed in. Much cheaper on Redis. */
export async function readUserDb(userId) {
  const user = await backend().readOne(userId);
  return wrap(user ? [user] : []);
}

/** Saves only the users that changed (or were removed) since the db object was read. */
export async function writeDb(db) {
  const snapshot = db[SNAPSHOT] || new Map();
  const changed = [];
  const seen = new Set();
  for (const user of db.users) {
    seen.add(user.id);
    const json = JSON.stringify(user);
    if (snapshot.get(user.id) !== json) changed.push([user.id, json]);
  }
  const removed = [...snapshot.keys()].filter((id) => !seen.has(id));
  if (!changed.length && !removed.length) return;
  await backend().apply(changed, removed);
  for (const [id, json] of changed) snapshot.set(id, json);
  for (const id of removed) snapshot.delete(id);
  db[SNAPSHOT] = snapshot;
}

export function findUser(db, id) {
  return db.users.find((user) => user.id === id);
}

export function publicUser(user) {
  if (!user) return null;
  // Only what the client needs; tasks, ratings and archives come from /api/plan.
  return {
    id: user.id, email: user.email, profile: user.profile || null, stage: user.stage || 1, createdAt: user.createdAt,
    name: user.google?.name || '', picture: user.google?.picture || '',
    auth: { google: Boolean(user.googleId), password: Boolean(user.passwordHash) }
  };
}
