// AI bot blocking rules. Edit this file to change who is blocked.
//
// Who counts as "AI" is decided in classify.js (AI_AGENTS list, the Signature-Agent
// header and Cloudflare's verified AI bot category). This file decides which of those
// get a 403 instead of the page. Search engines (Googlebot, Bingbot, ...) and real
// people are never classed as AI, so they are never blocked here.
//
// Quick switch without editing code: in Cloudflare Pages → Settings → Variables,
// set AI_BLOCK = off to turn blocking off (tracking keeps working).

// Block AI bots by purpose. Remove a purpose to let that kind through.
//   training  - collects pages to train AI models (GPTBot, ClaudeBot, CCBot, Bytespider, ...)
//   search    - builds an AI search index (OAI-SearchBot, PerplexityBot, Claude-SearchBot, ...)
//   assistant - fetches a page live because a user asked an AI about it (ChatGPT-User, Claude-User, ...)
//   agent     - AI browsing on its own (ChatGPT agent, signed agents, Firecrawl, ...)
export const BLOCK_PURPOSES = ['training', 'search', 'assistant', 'agent'];

// Names from AI_AGENTS (classify.js) to always let through, even if their purpose is blocked.
// Example: ['ChatGPT-User', 'Claude-User'] lets AI assistants read a page a user asked about.
export const ALLOW_AGENTS = [];

// Extra User-Agent patterns to block that are not in AI_AGENTS. Example: [/SomeNewBot/i]
export const EXTRA_BLOCK = [];

// Paths AI bots may still fetch, so they can read the robots.txt rules.
export const ALWAYS_ALLOW_PATHS = ['/robots.txt'];

export function shouldBlock(c, ua, path, env) {
  const off = String((env && env.AI_BLOCK) || '').toLowerCase();
  if (off === 'off' || off === 'false' || off === '0') return false;
  if (ALWAYS_ALLOW_PATHS.includes(path)) return false;
  if (EXTRA_BLOCK.some((re) => re.test(ua))) return true;
  if (c.ua_class !== 'ai') return false;
  if (c.agent && ALLOW_AGENTS.includes(c.agent)) return false;
  return BLOCK_PURPOSES.includes(c.purpose || 'agent');
}

export function blockedResponse(method) {
  const body = 'Access by AI crawlers and agents is not permitted on this site. See /robots.txt.\n';
  return new Response(method === 'HEAD' ? null : body, {
    status: 403,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, noai, noimageai',
    },
  });
}
