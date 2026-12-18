// Shared helpers for the Pages Functions in /functions.
// Kept outside /functions so it is bundled, not routed.

export const NO_STORE = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
};

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...NO_STORE, ...headers },
  });
}

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Constant-time string compare (hash both sides so lengths match).
async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

// HTTP Basic auth against the ADMIN_PASSWORD secret (user name: ADMIN_USER or "admin").
// Returns null when the request is allowed, or a Response to send back.
export async function requireAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) {
    return new Response('Admin is not set up yet: add the ADMIN_PASSWORD secret in Cloudflare.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', ...NO_STORE },
    });
  }
  const challenge = new Response('Sign in required.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Sama admin", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      ...NO_STORE,
    },
  });
  const header = request.headers.get('Authorization') || '';
  const [scheme, encoded] = header.split(' ');
  if (!encoded || scheme.toLowerCase() !== 'basic') return challenge;

  let decoded;
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)));
  } catch {
    return challenge;
  }
  const i = decoded.indexOf(':');
  if (i < 0) return challenge;
  const user = decoded.slice(0, i);
  const pass = decoded.slice(i + 1);
  const userOk = await safeEqual(user, env.ADMIN_USER || 'admin');
  const passOk = await safeEqual(pass, env.ADMIN_PASSWORD);
  return userOk && passOk ? null : challenge;
}
