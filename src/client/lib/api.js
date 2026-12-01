// The API is served by the same Next.js app (app/api), so it is always a relative URL.
export const API_URL = '/api';
const TOKEN_KEY = 'internpath_token';

export const storage = {
  get(key, fallback = null) { try { const v = localStorage.getItem(key); return v === null ? fallback : v; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* storage unavailable */ } },
  json(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } }
};
export const getToken = () => storage.get(TOKEN_KEY);
export const setToken = (token) => (token ? storage.set(TOKEN_KEY, token) : storage.remove(TOKEN_KEY));

// The device's own calendar date, so "today", the roadmap and the streak follow the student's time zone.
export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function headersFor(options = {}) {
  const headers = { 'Content-Type': 'application/json', 'x-local-date': todayKey(), ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
const NETWORK = 'Could not reach the API. Check your connection and try again.';

async function failure(response) {
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) window.dispatchEvent(new CustomEvent('internpath:unauthorized'));
  const error = new Error(data.message || 'Something went wrong. Please try again.');
  error.status = response.status;
  error.data = data;
  return error;
}

export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options, headers: headersFor(options),
      body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body
    });
  } catch { throw new Error(NETWORK); }
  if (!response.ok) throw await failure(response);
  return response.json().catch(() => ({}));
}

// POST with a server-sent-event response: onEvent(event, data) is called for each event.
export async function streamApi(path, body, onEvent, signal) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { method: 'POST', headers: headersFor(), body: JSON.stringify(body), signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new Error(NETWORK);
  }
  if (!response.ok) throw await failure(response);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index;
    while ((index = buffer.indexOf('\n\n')) !== -1) {
      const block = buffer.slice(0, index);
      buffer = buffer.slice(index + 2);
      const event = block.match(/^event: (.*)$/m)?.[1] || 'message';
      const data = block.match(/^data: (.*)$/m)?.[1];
      if (!data) continue;
      let parsed;
      try { parsed = JSON.parse(data); } catch { continue; }
      onEvent(event, parsed);
    }
  }
}
