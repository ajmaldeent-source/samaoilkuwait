// GET /api/admin/enquiries?status=new|read|handled|spam|all&q=text&limit=50&offset=0
// Lists enquiries newest first, plus a count per status.
import { json } from '../../../../lib/http.js';

const STATUSES = ['new', 'read', 'handled', 'spam'];

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const status = url.searchParams.get('status') || 'inbox';
  const q = (url.searchParams.get('q') || '').trim().slice(0, 100);
  const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 50, 1), 200);
  const offset = Math.max(parseInt(url.searchParams.get('offset'), 10) || 0, 0);

  const where = [];
  const args = [];
  if (STATUSES.includes(status)) {
    where.push('status = ?');
    args.push(status);
  } else if (status === 'inbox') {
    where.push("status != 'spam'");
  } // 'all' = no filter
  if (q) {
    const like = "LIKE ? ESCAPE '\\'";
    where.push(`(name ${like} OR email ${like} OR company ${like} OR message ${like})`);
    const pattern = '%' + q.replace(/[%_\\]/g, (c) => '\\' + c) + '%';
    args.push(pattern, pattern, pattern, pattern);
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const list = env.DB.prepare(
    `SELECT id, created_at, name, email, phone, company, topic, message, lang, status, handled_at, country
       FROM enquiries ${whereSql}
      ORDER BY created_at DESC, id DESC
      LIMIT ? OFFSET ?`
  ).bind(...args, limit, offset);
  const total = env.DB.prepare(`SELECT COUNT(*) AS n FROM enquiries ${whereSql}`).bind(...args);
  const counts = env.DB.prepare('SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status');

  const [rows, totalRow, countRows] = await env.DB.batch([list, total, counts]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const r of countRows.results) byStatus[r.status] = r.n;

  return json({ items: rows.results, total: totalRow.results[0].n, limit, offset, counts: byStatus });
}
