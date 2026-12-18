// Protects every /api/admin/* endpoint with the admin password,
// and blocks cross-site writes (browsers resend Basic auth automatically).
import { requireAdmin, json } from '../../../lib/http.js';

export async function onRequest({ request, env, next }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const origin = request.headers.get('Origin');
    if (origin && origin !== new URL(request.url).origin) {
      return json({ error: 'Cross-site request blocked.' }, 403);
    }
    if (request.headers.get('X-Requested-With') !== 'sama-admin') {
      return json({ error: 'Missing X-Requested-With header.' }, 403);
    }
  }
  if (!env.DB) return json({ error: 'Database is not bound: add the D1 binding "DB" in Cloudflare.' }, 503);
  return next();
}
