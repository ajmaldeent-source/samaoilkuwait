// Protects /admin/ (the enquiries dashboard page) with the admin password.
import { requireAdmin, NO_STORE } from '../../lib/http.js';

export async function onRequest({ request, env, next }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const res = await next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(NO_STORE)) out.headers.set(k, v);
  return out;
}
