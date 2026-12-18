// PATCH  /api/admin/enquiries/:id   body {"status":"read"|"handled"|"new"|"spam"}
// DELETE /api/admin/enquiries/:id
import { json } from '../../../../lib/http.js';

const STATUSES = ['new', 'read', 'handled', 'spam'];

function parseId(params) {
  const id = Number(params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function onRequestPatch({ request, env, params }) {
  const id = parseId(params);
  if (!id) return json({ error: 'Bad id.' }, 400);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Send JSON.' }, 400);
  }
  if (!STATUSES.includes(body.status)) return json({ error: 'Unknown status.' }, 400);

  const res = await env.DB.prepare(
    `UPDATE enquiries
        SET status = ?1,
            handled_at = CASE WHEN ?1 = 'handled' THEN strftime('%Y-%m-%dT%H:%M:%SZ','now') ELSE NULL END
      WHERE id = ?2`
  ).bind(body.status, id).run();
  if (!res.meta.changes) return json({ error: 'Not found.' }, 404);
  return json({ ok: true, id, status: body.status });
}

export async function onRequestDelete({ env, params }) {
  const id = parseId(params);
  if (!id) return json({ error: 'Bad id.' }, 400);
  const res = await env.DB.prepare('DELETE FROM enquiries WHERE id = ?').bind(id).run();
  if (!res.meta.changes) return json({ error: 'Not found.' }, 404);
  return json({ ok: true, id });
}
