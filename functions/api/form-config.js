// GET /api/form-config : public settings the contact form needs in the browser.
// The Turnstile site key is public by design; the secret key never leaves the server.
import { json } from '../../lib/http.js';

export function onRequestGet({ env }) {
  return json(
    { turnstileSiteKey: (env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY) || null },
    200,
    { 'Cache-Control': 'public, max-age=300' }
  );
}
