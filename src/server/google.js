// "Sign in with Google": the browser gets an ID token from Google Identity Services and the
// server checks it with Google's tokeninfo endpoint (no extra library, works on Vercel).
const ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);
const fail = (message, status = 401) => Object.assign(new Error(message), { status, expose: true });

export const googleClientId = () => String(process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim();

export async function verifyGoogleCredential(credential) {
  const clientId = googleClientId();
  if (!clientId) throw fail('Google sign-in is not configured on this server.', 503);
  if (typeof credential !== 'string' || credential.length < 20 || credential.length > 4096) throw fail('Google sign-in failed. Please try again.', 400);
  let info;
  try {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, { cache: 'no-store' });
    if (!response.ok) throw fail('Google sign-in failed. Please try again.');
    info = await response.json();
  } catch (error) {
    if (error.expose) throw error;
    throw fail('Could not reach Google. Please try again.', 502);
  }
  if (info.aud !== clientId || !ISSUERS.has(info.iss)) throw fail('Google sign-in failed. Please try again.');
  if (Number(info.exp) * 1000 < Date.now()) throw fail('Google sign-in expired. Please try again.');
  if (String(info.email_verified) !== 'true' || !info.email) throw fail('Your Google email address is not verified.');
  return { sub: String(info.sub), email: String(info.email).toLowerCase(), name: String(info.name || '').slice(0, 80), picture: String(info.picture || '').slice(0, 500) };
}
