// Runs before every page and API request. Refuses AI crawlers, assistants and
// agents with HTTP 403. robots.txt stays readable so bots can see the rules.
// The block list is in lib/ai-bots.js. Search engines and people are unaffected.
import { isAiBot, blockingEnabled } from '../lib/ai-bots.js';

const ALWAYS_ALLOW = new Set(['/robots.txt']);

export async function onRequest({ request, env, next }) {
  const path = new URL(request.url).pathname;
  if (!ALWAYS_ALLOW.has(path) && blockingEnabled(env) && isAiBot(request)) {
    return new Response(request.method === 'HEAD' ? null : 'Access by AI crawlers and agents is not permitted on this site. See /robots.txt.\n', {
      status: 403,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'x-robots-tag': 'noai, noimageai',
      },
    });
  }
  return next();
}
