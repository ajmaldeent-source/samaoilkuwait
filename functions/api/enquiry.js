// POST /api/enquiry : saves a contact-form enquiry into D1.
//
// Works two ways:
//  - fetch() from assets/site.js with "Accept: application/json"  -> JSON reply
//  - plain HTML form post (no JavaScript)                          -> 303 redirect back to the contact page
//
// Security checks, in order:
//  1. Same-site only (Origin header must match this site when the browser sends one)
//  2. Hidden honeypot field + minimum fill time  -> silent fake success for bots
//  3. Server-side validation: required fields, email/phone format, length limits
//  4. Cloudflare Turnstile token (when TURNSTILE_SECRET_KEY is set)
//  5. At most RATE_LIMIT enquiries per visitor IP per hour
// Messages full of links are still saved, but go straight to the "spam" tab.
import { json, sha256Hex, NO_STORE } from '../../lib/http.js';

const RATE_LIMIT = 5;
const MIN_FILL_MS = 3000;
const MAX_LINKS = 3;
const LIMITS = { name: 120, email: 200, phone: 40, company: 160, topic: 80, message: 5000 };
const MIN = { name: 2, message: 10 };
const EMAIL_RE = /^[^\s@<>()[\]\\",;:]+@[^\s@<>()[\]\\",;:]+\.[a-z]{2,}$/i;
const PHONE_RE = /^\+?[\d\s()\-.]{6,40}$/;
const NAME_BAD_RE = /[<>{}\[\]\\]|https?:\/\/|www\./i;
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function clean(value, max) {
  return String(value ?? '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    // drop control chars, zero-width chars and bidi overrides (keeps normal RTL/LTR marks)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .trim()
    .slice(0, max);
}

function reply(request, lang, ok, code, status, extra = {}) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  if (wantsJson) return json(ok ? { ok: true } : { ok: false, error: code, ...extra }, status);
  const page = lang === 'ar' ? '/ar/contact.html' : '/contact.html';
  const hash = ok ? '#sent' : '#send-error';
  return new Response(null, { status: 303, headers: { Location: page + hash, ...NO_STORE } });
}

// Returns a list of field names that fail validation.
function validate(d) {
  const bad = [];
  if (d.name.length < MIN.name || NAME_BAD_RE.test(d.name)) bad.push('name');
  if (!EMAIL_RE.test(d.email)) bad.push('email');
  if (d.phone && !PHONE_RE.test(d.phone)) bad.push('phone');
  if (NAME_BAD_RE.test(d.company)) bad.push('company');
  if (d.message.length < MIN.message) bad.push('message');
  return bad;
}

async function verifyTurnstile(env, token, ip) {
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET_KEY);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch(env.TURNSTILE_VERIFY_URL || SITEVERIFY, { method: 'POST', body });
    const out = await res.json();
    if (!out.success) console.warn('turnstile rejected', out['error-codes']);
    return out.success === true;
  } catch (err) {
    console.error('turnstile verify failed', err);
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) {
    return json({ ok: false, error: 'forbidden' }, 403);
  }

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
  const bad = validate(data);
  if (bad.length) return reply(request, lang, false, 'invalid', 400, { fields: bad });

  const ip = request.headers.get('CF-Connecting-IP') || '';

  if (env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY) {
    const passed = await verifyTurnstile(env, clean(form.get('cf-turnstile-response'), 2048), ip);
    if (!passed) return reply(request, lang, false, 'captcha', 403);
  }

  if (!env.DB) return reply(request, lang, false, 'not_configured', 503);

  const ipHash = ip ? await sha256Hex('sama-enquiry:' + ip) : null;
  const links = (data.message.match(/https?:\/\/|www\./gi) || []).length;
  const status = links > MAX_LINKS ? 'spam' : 'new';

  try {
    if (ipHash) {
      const recent = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM enquiries WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 hour')"
      ).bind(ipHash).first('n');
      if (recent >= RATE_LIMIT) return reply(request, lang, false, 'rate_limited', 429);
    }

    await env.DB.prepare(
      `INSERT INTO enquiries (name, email, phone, company, topic, message, lang, status, ip_hash, country, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      data.name, data.email, data.phone || null, data.company || null, data.topic || null, data.message,
      lang, status, ipHash, request.cf?.country || null, clean(request.headers.get('User-Agent'), 300) || null
    ).run();
  } catch (err) {
    console.error('enquiry insert failed', err);
    return reply(request, lang, false, 'server_error', 500);
  }

  return reply(request, lang, true, null, 201);
}
