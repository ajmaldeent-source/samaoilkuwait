// Logs every page view (server side, so it also sees bots that never run JavaScript)
// and tags the HTML with a random visit id so the browser beacon can confirm a human.
// It also blocks AI crawlers and agents with a 403 (rules in _lib/blocklist.js); blocked
// hits are still logged as AI with status 403, so the dashboard shows what was blocked.
// If the D1 binding "DB" is missing, nothing is logged, but blocking still works.
import { classifyRequest, finalClass } from './_lib/classify.js';
import { ensureSchema } from './_lib/db.js';
import { shouldBlock, blockedResponse } from './_lib/blocklist.js';

const TRACKED_FILES = /^\/(robots\.txt|sitemap\.xml|llms\.txt)$/;

function isPage(path) {
  if (path.startsWith('/admin') || path.startsWith('/api/') || path.startsWith('/assets/')) return false;
  if (TRACKED_FILES.test(path)) return true;
  const last = path.split('/').pop();
  return last === '' || last.endsWith('.html') || !last.includes('.');
}

function normPath(path) {
  let p = path.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  return p.slice(0, 200) || '/';
}

function referrer(request, url) {
  const src = url.searchParams.get('utm_source');
  if (src) return src.toLowerCase().slice(0, 80);
  const r = request.headers.get('referer');
  if (!r) return null;
  try {
    const h = new URL(r).hostname.replace(/^www\./, '');
    return h === url.hostname.replace(/^www\./, '') ? null : h.slice(0, 80);
  } catch { return null; }
}

function saveVisit(context, row) {
  const { env } = context;
  context.waitUntil((async () => {
    try {
      await ensureSchema(env.DB);
      await env.DB.prepare(
        `INSERT INTO visits (id, ts, day, path, status, ua, ua_class, agent, operator, purpose, country, asorg, dc, ref, js, wd, act, cls)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(row.id, row.ts, row.day, row.path, row.status, row.ua, row.ua_class, row.agent, row.operator,
             row.purpose, row.country, row.asorg, row.dc, row.ref, 0, 0, 0, row.cls).run();
    } catch (e) { console.error('visit log failed', e); }
  })());
}

function visitRow(request, url, c, status) {
  const now = Date.now();
  const row = {
    id: crypto.randomUUID(), ts: now, day: new Date(now).toISOString().slice(0, 10),
    path: normPath(url.pathname), status,
    ua: (request.headers.get('user-agent') || '').slice(0, 400),
    ...c,
    country: (request.cf && request.cf.country) || null,
    asorg: ((request.cf && request.cf.asOrganization) || '').slice(0, 100) || null,
    ref: referrer(request, url),
    js: 0, wd: 0, act: 0,
  };
  row.cls = finalClass(row);
  return row;
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  let c = classifyRequest(request);

  // 1) Block AI crawlers and agents (every path that reaches Functions, except robots.txt).
  const ua = request.headers.get('user-agent') || '';
  if (!url.pathname.startsWith('/admin') && shouldBlock(c, ua, url.pathname, env)) {
    if (c.ua_class !== 'ai') c = { ...c, ua_class: 'ai', agent: 'Custom block rule', operator: null, purpose: 'training' };
    if (env.DB && isPage(url.pathname)) saveVisit(context, visitRow(request, url, c, 403));
    return blockedResponse(request.method);
  }

  // 2) Track page views.
  if (!env.DB || (request.method !== 'GET' && request.method !== 'HEAD') || !isPage(url.pathname)) {
    return next();
  }

  // Always fetch the full page (no 304), so every view gets its own fresh visit id.
  const h = new Headers(request.headers);
  h.delete('if-none-match');
  h.delete('if-modified-since');
  const res = await next(new Request(request, { headers: h }));

  if (res.status >= 300 && res.status !== 404) return res;

  const row = visitRow(request, url, c, res.status);
  const id = row.id;
  saveVisit(context, row);

  const type = res.headers.get('content-type') || '';
  if (!type.includes('text/html')) return res;

  const out = new HTMLRewriter()
    .on('html', { element(el) { el.setAttribute('data-v', id); } })
    .transform(res);
  const headers = new Headers(out.headers);
  headers.delete('etag');
  headers.set('cache-control', 'private, no-cache');
  return new Response(out.body, { status: out.status, statusText: out.statusText, headers });
}
