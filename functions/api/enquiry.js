// POST /api/enquiry : saves a contact-form enquiry into D1.
//
// Works two ways:
//  - fetch() from assets/site.js with "Accept: application/json"  -> JSON reply
//  - plain HTML form post (no JavaScript)                          -> 303 redirect back to the contact page
//
// Spam protection: hidden honeypot field, minimum fill time, field limits,
// and at most RATE_LIMIT enquiries per visitor IP per hour.
import { json, sha256Hex, NO_STORE } from '../../lib/http.js';

const RATE_LIMIT = 5;
const MIN_FILL_MS = 3000;
const LIMITS = { name: 120, email: 200, phone: 40, company: 160, topic: 80, message: 5000 };
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

function clean(value, max) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function reply(request, lang, ok, code, status) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  if (wantsJson) return json(ok ? { ok: true } : { ok: false, error: code }, status);
  const page = lang === 'ar' ? '/ar/contact.html' : '/contact.html';
  const hash = ok ? '#sent' : '#send-error';
  return new Response(null, { status: 303, headers: { Location: page + hash, ...NO_STORE } });
}

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 'en', false, 'bad_request', 400);
  }
  const lang = form.get('lang') === 'ar' ? 'ar' : 'en';

  // Honeypot: real people never see or fill the "website" field.
  // Bots get a normal-looking success so they don't retry.
  if (clean(form.get('website'), 200)) return reply(request, lang, true, null, 200);

  // Filled faster than a person could type (only checked when JS set the start time).
  const started = Number(form.get('ts'));
  if (started && Date.now() - started < MIN_FILL_MS) return reply(request, lang, true, null, 200);

  const data = {};
  for (const [field, max] of Object.entries(LIMITS)) data[field] = clean(form.get(field), max);
  if (!data.name || !data.message || !EMAIL_RE.test(data.email)) {
    return reply(request, lang, false, 'invalid', 400);
  }

  if (!env.DB) return reply(request, lang, false, 'not_configured', 503);

  const ip = request.headers.get('CF-Connecting-IP') || '';
  const ipHash = ip ? await sha256Hex('sama-enquiry:' + ip) : null;

  try {
    if (ipHash) {
      const recent = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM enquiries WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 hour')"
      ).bind(ipHash).first('n');
      if (recent >= RATE_LIMIT) return reply(request, lang, false, 'rate_limited', 429);
    }

    await env.DB.prepare(
      `INSERT INTO enquiries (name, email, phone, company, topic, message, lang, ip_hash, country, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      data.name, data.email, data.phone || null, data.company || null, data.topic || null, data.message,
      lang, ipHash, request.cf?.country || null, clean(request.headers.get('User-Agent'), 300) || null
    ).run();
  } catch (err) {
    console.error('enquiry insert failed', err);
    return reply(request, lang, false, 'server_error', 500);
  }

  return reply(request, lang, true, null, 201);
}
