import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useLanguage } from '../i18n';

// "Continue with Google" using Google Identity Services. Google returns an ID token in the
// browser; the server verifies it and signs the student in (or creates the account).
const SCRIPT = 'https://accounts.google.com/gsi/client';
let loader = null;
function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve();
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
  const { meta, L, lang, t } = useLanguage();
  const box = useRef(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const clientId = meta.googleClientId;

  useEffect(() => {
    if (!clientId) return undefined;
    let active = true;
    loadGis().then(() => {
      if (!active || !box.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        ux_mode: 'popup',
        callback: async ({ credential }) => {
          setBusy(true);
          try { onSession(await api('/auth/google', { method: 'POST', body: { credential } })); }
          catch (err) { onError?.(t(err.message)); }
          finally { setBusy(false); }
        }
      });
      box.current.innerHTML = '';
      window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: lang, width: Math.min(400, box.current.offsetWidth || 360) });
      setReady(true);
    }).catch(() => active && onError?.(L('Không tải được nút Google. Kiểm tra kết nối mạng.', 'Could not load Google sign-in. Check your connection.')));
    return () => { active = false; };
  }, [clientId, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!clientId) {
    // Not configured yet: show the button so the layout is final, with a clear note for the owner.
    return <button type="button" className="btn btn-google" onClick={() => onError?.(L('Đăng nhập Google chưa được bật trên máy chủ: thêm biến GOOGLE_CLIENT_ID (xem README).', 'Google sign-in is not enabled on the server: add GOOGLE_CLIENT_ID (see README).'))}>
      <GoogleMark /> {L('Tiếp tục với Google', 'Continue with Google')}
    </button>;
  }
  return <div className={`google-slot ${busy ? 'busy' : ''}`}>
    {!ready && <span className="btn btn-google" aria-hidden="true"><GoogleMark /> {L('Tiếp tục với Google', 'Continue with Google')}</span>}
    <div ref={box} className="google-box" />
  </div>;
}
