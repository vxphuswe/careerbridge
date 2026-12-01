import { api } from '../../../src/server/app.js';
import { handleRequest } from '../../../src/server/http.js';

// Needs Node.js (bcryptjs, jsonwebtoken, node:crypto), not the Edge runtime.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// AI answers can stream for a while; this is the longest a request may run on Vercel.
export const maxDuration = 60;

const handler = (request) => handleRequest(api, request);
export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
