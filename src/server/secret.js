// JWT signing secret. In production a missing secret is an error, never a silent default.
export function jwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw Object.assign(new Error('JWT_SECRET is not set. Add it under Project Settings → Environment Variables.'), { status: 503, expose: true });
  }
  return 'internpath-demo-secret-change-me';
}
