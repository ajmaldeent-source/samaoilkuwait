// Browser beacon: confirms that JavaScript ran and records automation / human-input signals
// for the visit id that the middleware put on the page. Updates only; never creates rows.
import { finalClass } from '../_lib/classify.js';

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_AGE_MS = 2 * 60 * 60 * 1000; // a visit id can be confirmed for 2 hours

export async function onRequestPost({ request, env }) {
  const empty = new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  if (!env.DB) return empty;
  const text = (await request.text()).slice(0, 1000);
  let b;
  try { b = JSON.parse(text); } catch { return empty; }
  if (!b || typeof b.id !== 'string' || !ID.test(b.id)) return empty;

  try {
    const r = await env.DB.prepare('SELECT ts, ua, ua_class, dc, js, wd, act FROM visits WHERE id = ?').bind(b.id).first();
    if (!r || Date.now() - r.ts > MAX_AGE_MS) return empty;
    // The beacon must come from the same browser that loaded the page.
    if ((request.headers.get('user-agent') || '').slice(0, 400) !== r.ua) return empty;

    const wd = r.wd || (b.wd ? 1 : 0);
    const act = r.act || (b.act ? 1 : 0);
    const dwell = Number.isFinite(b.t) ? Math.max(0, Math.min(Math.round(b.t), 86400000)) : null;
    const cls = finalClass({ ua_class: r.ua_class, dc: r.dc, js: 1, wd, act });
    await env.DB.prepare('UPDATE visits SET js = 1, wd = ?, act = ?, dwell = COALESCE(?, dwell), cls = ? WHERE id = ?')
      .bind(wd, act, dwell, cls, b.id).run();
  } catch (e) { console.error('beacon failed', e); }
  return empty;
}

export function onRequest() {
  return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
}
