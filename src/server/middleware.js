import jwt from 'jsonwebtoken';
import { findUser, readUserDb } from './store.js';
import { jwtSecret } from './secret.js';

export async function authRequired(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });
  const secret = jwtSecret();
  let payload;
  try { payload = jwt.verify(token, secret); }
  catch { return res.status(401).json({ message: 'Your session expired. Please sign in again.' }); }
  const user = findUser(await readUserDb(payload.sub), payload.sub);
  if (!user) return res.status(401).json({ message: 'This account no longer exists. Please sign in again.' });
  req.userId = user.id;
  return next();
}
