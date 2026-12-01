import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useLanguage } from '../i18n';

// "Continue with Google": our own button (always the same text, never "Continue as <name>").
// It opens Google's sign-in popup via Google Identity Services, gets an access token for
// openid/email/profile, and the server verifies it before signing the student in.
const SCRIPT = 'https://accounts.google.com/gsi/client';
let loader = null;
function loadGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = SCRIPT; tag.async = true; tag.defer = true;
      tag.onload = () => resolve(); tag.onerror = () => { loader = null; reject(new Error('gis')); };
      document.head.appendChild(tag);
    });
  }
  return loader;
}

const GoogleMark = () => <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>;

export default function GoogleButton({ onSession, onError }) {
  const { meta, L, t } = useLanguage();
  const client = useRef(null);
  const [busy, setBusy] = useState(false);
  const clientId = meta.googleClientId;

  useEffect(() => {
    if (!clientId) return undefined;
    let active = true;
    loadGis().then(() => {
      if (!active) return;
      client.current = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (response) => {
          if (response.error || !response.access_token) { setBusy(false); return; }
          try { onSession(await api('/auth/google', { method: 'POST', body: { accessToken: response.access_token } })); }
          catch (err) { onError?.(t(err.message)); }
          finally { setBusy(false); }
        },
        error_callback: () => setBusy(false) // popup closed or blocked
      });
    }).catch(() => active && onError?.(L('Không tải được đăng nhập Google. Kiểm tra kết nối mạng.', 'Could not load Google sign-in. Check your connection.')));
    return () => { active = false; };
  }, [clientId]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    if (!clientId) { onError?.(L('Đăng nhập Google chưa được bật trên máy chủ: thêm biến GOOGLE_CLIENT_ID (xem README).', 'Google sign-in is not enabled on the server: add GOOGLE_CLIENT_ID (see README).')); return; }
    if (!client.current) { onError?.(L('Đang tải Google, thử lại sau một giây.', 'Google is still loading, try again in a second.')); return; }
    setBusy(true);
    client.current.requestAccessToken({ prompt: 'select_account' });
  };

  return <button type="button" className="btn btn-google" onClick={start} disabled={busy}>
    <GoogleMark /> {busy ? L('Đang kết nối Google…', 'Connecting to Google…') : L('Tiếp tục với Google', 'Continue with Google')}
  </button>;
}
