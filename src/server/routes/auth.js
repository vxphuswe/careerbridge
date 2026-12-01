import { Router } from '../http.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { findUser, publicUser, readDb, readUserDb, writeDb } from '../store.js';
import { authRequired } from '../middleware.js';
import { jwtSecret } from '../secret.js';
import { verifyGoogleAccessToken, verifyGoogleCredential } from '../google.js';

const router = Router();
const makeToken = (user) => jwt.sign({ sub: user.id }, jwtSecret(), { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
  if (password.length < 8) return res.status(400).json({ message: 'Use a password with at least 8 characters.' });
  const db = await readDb();
  if (db.users.some((user) => user.email === email)) return res.status(409).json({ message: 'An account with this email already exists.' });
  const user = {
    id: crypto.randomUUID(), email,
    passwordHash: await bcrypt.hash(password, 10),
    profile: null, analysis: null, tasks: [],
    createdAt: new Date().toISOString(), resetToken: null, resetTokenExpiresAt: null
  };
  db.users.push(user);
  await writeDb(db);
  return res.status(201).json({ token: makeToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const db = await readDb();
  const user = db.users.find((item) => item.email === email);
  if (user && !user.passwordHash && user.googleId) return res.status(401).json({ message: 'This account signs in with Google. Use the Google button.' });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  return res.json({ token: makeToken(user), user: publicUser(user) });
});

// Sign in (or sign up) with a Google account. A Google-verified email that already has a
// password account is linked to it, so the student keeps all their data.
router.post('/google', async (req, res) => {
  let info;
  try { info = req.body?.accessToken ? await verifyGoogleAccessToken(req.body.accessToken) : await verifyGoogleCredential(req.body?.credential); }
  catch (error) { return res.status(error.status || 401).json({ message: error.message }); }
  const db = await readDb();
  let user = db.users.find((item) => item.googleId === info.sub) || db.users.find((item) => item.email === info.email);
  const created = !user;
  if (!user) {
    user = {
      id: crypto.randomUUID(), email: info.email, passwordHash: null,
      profile: null, analysis: null, tasks: [],
      createdAt: new Date().toISOString(), resetToken: null, resetTokenExpiresAt: null
    };
    db.users.push(user);
  }
  user.googleId = info.sub;
  user.google = { name: info.name, picture: info.picture };
  await writeDb(db);
  return res.status(created ? 201 : 200).json({ token: makeToken(user), user: publicUser(user), created });
});

router.get('/me', authRequired, async (req, res) => {
  const user = findUser(await readUserDb(req.userId), req.userId);
  res.json({ user: publicUser(user) });
});

router.post('/forgot-password', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const db = await readDb();
  const user = db.users.find((item) => item.email === email);
  if (!user) return res.json({ message: 'If the email is registered, a reset link would be sent. In demo mode, no email is sent.' });
  user.resetToken = crypto.randomBytes(24).toString('hex');
  user.resetTokenExpiresAt = Date.now() + 15 * 60 * 1000;
  await writeDb(db);
  return res.json({ message: 'Demo reset token generated. No email was sent.', demoToken: user.resetToken });
});

router.post('/reset-password', async (req, res) => {
  const token = String(req.body.token || '').trim();
  const password = String(req.body.password || '');
  if (password.length < 8) return res.status(400).json({ message: 'Use a password with at least 8 characters.' });
  const db = await readDb();
  const user = db.users.find((item) => item.resetToken === token && item.resetTokenExpiresAt > Date.now());
  if (!user) return res.status(400).json({ message: 'This reset token is invalid or has expired. Request a new one.' });
  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetToken = null;
  user.resetTokenExpiresAt = null;
  await writeDb(db);
  return res.json({ message: 'Password reset successfully. You can now sign in.' });
});

router.post('/change-password', authRequired, async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  if (newPassword.length < 8) return res.status(400).json({ message: 'New password must have at least 8 characters.' });
  const db = await readUserDb(req.userId);
  const user = findUser(db, req.userId);
  // Google-only accounts may add a password without knowing an old one.
  if (user.passwordHash && !(await bcrypt.compare(currentPassword, user.passwordHash))) return res.status(400).json({ message: 'Current password is incorrect.' });
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await writeDb(db);
  return res.json({ message: 'Password changed successfully.' });
});

router.delete('/account', authRequired, async (req, res) => {
  const db = await readUserDb(req.userId);
  db.users = db.users.filter((user) => user.id !== req.userId);
  await writeDb(db);
  return res.json({ message: 'Your demo account and its data have been deleted.' });
});

export default router;
