// Password protection for /admin/* (browser login box, HTTP Basic auth).
// Set the password as an encrypted environment variable named DASHBOARD_PASSWORD
// in the Pages project. Any username works.

const enc = new TextEncoder();
async function sameSecret(a, b) {
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(x, y);
}

const PRIVATE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };

export async function onRequest({ request, env, next }) {
  const pw = env.DASHBOARD_PASSWORD;
  if (!pw) return new Response('Dashboard not set up: add DASHBOARD_PASSWORD in Cloudflare Pages settings.', { status: 503, headers: PRIVATE });

  const auth = request.headers.get('authorization') || '';
  let given = null;
  if (auth.startsWith('Basic ')) {
    try { const d = atob(auth.slice(6)); given = d.slice(d.indexOf(':') + 1); } catch { given = null; }
  }
  if (given === null || !(await sameSecret(given, pw))) {
    return new Response('Login required', { status: 401, headers: { ...PRIVATE, 'www-authenticate': 'Basic realm="Sama visits", charset="UTF-8"' } });
  }

  const res = await next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(PRIVATE)) out.headers.set(k, v);
  return out;
}
