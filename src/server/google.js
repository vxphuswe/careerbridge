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

// The app's own "Continue with Google" button uses the OAuth popup, which returns an access token
// instead of an ID token. It is checked the same way: issued for this app, verified email.
export async function verifyGoogleAccessToken(accessToken) {
  const clientId = googleClientId();
  if (!clientId) throw fail('Google sign-in is not configured on this server.', 503);
  if (typeof accessToken !== 'string' || accessToken.length < 20 || accessToken.length > 4096) throw fail('Google sign-in failed. Please try again.', 400);
  let info; let profile = {};
  try {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`, { cache: 'no-store' });
    if (!response.ok) throw fail('Google sign-in failed. Please try again.');
    info = await response.json();
    const me = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' });
    if (me.ok) profile = await me.json();
  } catch (error) {
    if (error.expose) throw error;
    throw fail('Could not reach Google. Please try again.', 502);
  }
  if ((info.aud || info.azp) !== clientId) throw fail('Google sign-in failed. Please try again.');
  if (Number(info.expires_in) <= 0) throw fail('Google sign-in expired. Please try again.');
  if (String(info.email_verified) !== 'true' || !info.email || !info.sub) throw fail('Your Google email address is not verified.');
  return { sub: String(info.sub), email: String(info.email).toLowerCase(), name: String(profile.name || '').slice(0, 80), picture: String(profile.picture || '').slice(0, 500) };
}
