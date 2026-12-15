// Dashboard data. Protected by functions/admin/_middleware.js.
import { ensureSchema, RETENTION_DAYS } from '../../_lib/db.js';

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: 'No database bound. Add a D1 binding named DB in Cloudflare Pages settings.' }, 503);
  const url = new URL(request.url);
  const days = Math.max(1, Math.min(parseInt(url.searchParams.get('days') || '30', 10) || 30, RETENTION_DAYS));
  const since = Date.now() - days * 86400000;
  const db = env.DB;
  await ensureSchema(db);

  // Housekeeping: drop rows past the retention window.
  await db.prepare('DELETE FROM visits WHERE ts < ?').bind(Date.now() - RETENTION_DAYS * 86400000).run();

  const q = (sql, ...args) => db.prepare(sql).bind(...args);
  const [totals, daily, agents, pages, aiRefs, recent, blocked] = await db.batch([
    q('SELECT cls, COUNT(*) n FROM visits WHERE ts >= ? GROUP BY cls', since),
    q('SELECT day, cls, COUNT(*) n FROM visits WHERE ts >= ? GROUP BY day, cls ORDER BY day', since),
    q(`SELECT agent, operator, purpose, COUNT(*) n, SUM(status = 403) blocked, MAX(ts) last FROM visits
       WHERE ts >= ? AND cls = 'ai' GROUP BY agent, operator, purpose ORDER BY n DESC LIMIT 25`, since),
    q(`SELECT path,
         SUM(cls='human') human, SUM(cls='ai') ai, SUM(cls='bot') bot,
         SUM(cls='automated') automated, SUM(cls='unverified') unverified, COUNT(*) n
       FROM visits WHERE ts >= ? GROUP BY path ORDER BY n DESC LIMIT 25`, since),
    q(`SELECT ref, COUNT(*) n FROM visits WHERE ts >= ? AND ref IS NOT NULL AND cls IN ('human','unverified')
       GROUP BY ref ORDER BY n DESC LIMIT 25`, since),
    q(`SELECT ts, path, cls, status, agent, ua, country, ref, dwell FROM visits WHERE ts >= ? ORDER BY ts DESC LIMIT 100`, since),
    q(`SELECT COUNT(*) n FROM visits WHERE ts >= ? AND status = 403`, since),
  ]);

  return json({
    days,
    totals: totals.results,
    daily: daily.results,
    agents: agents.results,
    pages: pages.results,
    refs: aiRefs.results,
    recent: recent.results,
    blocked: (blocked.results[0] || {}).n || 0,
  });
}
