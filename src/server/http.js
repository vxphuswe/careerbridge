// A tiny Express-style router that runs on Next.js route handlers (Web Request / Response).
// It lets the original route files keep their (req, res, next) shape, including the SSE stream.
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const BODY_LIMIT = 1_000_000; // 1 MB, same as the old express.json({ limit: '1mb' })

function compile(path) {
  const keys = [];
  const source = path.replace(/\/+$/, '').split('/').map((part) => {
    if (part.startsWith(':')) { keys.push(part.slice(1)); return '([^/]+)'; }
    return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('/');
  return { regex: new RegExp(`^${source}/?$`), keys };
}

export function Router() {
  const layers = [];
  const router = {
    layers,
    use(...handlers) { layers.push({ type: 'use', handlers }); return router; },
    mount(prefix, child) { layers.push({ type: 'mount', prefix, child }); return router; }
  };
  for (const method of METHODS) {
    router[method] = (path, ...handlers) => {
      layers.push({ type: 'route', method: method.toUpperCase(), ...compile(path), handlers });
      return router;
    };
  }
  return router;
}

const safeDecode = (value) => { try { return decodeURIComponent(value); } catch { return value; } };

function collect(router, method, path, out) {
  for (const layer of router.layers) {
    if (layer.type === 'use') {
      for (const fn of layer.handlers) out.push({ fn, params: {} });
    } else if (layer.type === 'mount') {
      if (path === layer.prefix || path.startsWith(`${layer.prefix}/`)) collect(layer.child, method, path.slice(layer.prefix.length) || '/', out);
    } else if (layer.method === method) {
      const match = layer.regex.exec(path);
      if (!match) continue;
      const params = {};
      layer.keys.forEach((key, index) => { params[key] = safeDecode(match[index + 1]); });
      for (const fn of layer.handlers) out.push({ fn, params });
    }
  }
}

export function createResponse(resolve) {
  const encoder = new TextEncoder();
  const closeListeners = [];
  const headers = new Headers();
  let statusCode = 200;
  let controller = null;
  let sent = false;
  let destroyed = false;
  let closeEmitted = false;
  const emitClose = () => {
    if (closeEmitted) return;
    closeEmitted = true;
    for (const listener of closeListeners) listener();
  };
  const res = {
    writableEnded: false,
    get headersSent() { return sent; },
    status(code) { statusCode = code; return res; },
    setHeader(name, value) { headers.set(name, value); return res; },
    json(body) {
      if (sent) return res;
      sent = true;
      res.writableEnded = true;
      headers.set('content-type', 'application/json; charset=utf-8');
      resolve(new Response(JSON.stringify(body), { status: statusCode, headers }));
      return res;
    },
    // Streaming: send the headers now, then write() chunks until end().
    writeHead(code, extra = {}) {
      if (sent) return res;
      sent = true;
      statusCode = code;
      for (const [name, value] of Object.entries(extra)) headers.set(name, value);
      const stream = new ReadableStream({
        start(c) { controller = c; },
        cancel() { destroyed = true; emitClose(); } // the browser went away
      });
      resolve(new Response(stream, { status: statusCode, headers }));
      return res;
    },
    write(chunk) {
      if (!controller || res.writableEnded || destroyed) return false;
      try { controller.enqueue(encoder.encode(String(chunk))); } catch { destroyed = true; }
      return true;
    },
    end() {
      if (res.writableEnded) return res;
      res.writableEnded = true;
      try { controller?.close(); } catch { /* stream already closed */ }
      emitClose();
      return res;
    },
    on(event, listener) { if (event === 'close') closeListeners.push(listener); return res; }
  };
  return res;
}

export function handleRequest(root, request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  return new Promise((resolve) => {
    const res = createResponse(resolve);
    (async () => {
      const req = { method, path, headers: Object.fromEntries(request.headers), query: Object.fromEntries(url.searchParams), params: {}, body: {} };
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        const text = await request.text();
        if (text.length > BODY_LIMIT) return res.status(413).json({ message: 'Request body is too large.' });
        if (text) {
          try { const parsed = JSON.parse(text); req.body = parsed && typeof parsed === 'object' ? parsed : {}; }
          catch { return res.status(400).json({ message: 'Invalid JSON body.' }); }
        }
      }
      const stack = [];
      collect(root, method, path, stack);
      let index = 0;
      const next = async () => {
        const item = stack[index++];
        if (!item) return;
        req.params = item.params;
        await item.fn(req, res, next);
      };
      await next();
      if (!res.headersSent) res.status(404).json({ message: `Route not found: ${method} ${path}` });
      return undefined;
    })().catch((error) => {
      console.error(error);
      if (!res.headersSent) res.status(error.status || 500).json({ message: error.expose ? error.message : 'Something went wrong on the server.' });
      else res.end();
    });
  });
}
