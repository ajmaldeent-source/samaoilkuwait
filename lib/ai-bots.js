// AI crawlers, AI assistants and AI agents that are refused by the server (HTTP 403).
// Edit this list to change who is blocked. Each entry is matched against the
// User-Agent header, case-insensitive. Also add new names to robots.txt.
//
// Search engines are NOT in this list and stay allowed: Googlebot, Bingbot,
// Applebot, DuckDuckBot, YandexBot, Baiduspider, and link previews (WhatsApp,
// LinkedIn, X, Facebook). Note: "Google-Extended" and "Applebot-Extended" are
// robots.txt tokens only, not real User-Agents, so they appear in robots.txt only.
export const AI_BOTS = [
  // OpenAI
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ChatGPT Agent', 'ChatGPT-Agent',
  // Anthropic
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Claude-Web', 'anthropic-ai',
  // Perplexity
  'PerplexityBot', 'Perplexity-User',
  // Google AI (not Googlebot)
  'Google-CloudVertexBot', 'Gemini-Deep-Research', 'NotebookLM',
  // ByteDance
  'Bytespider', 'TikTokSpider',
  // Others
  'CCBot', 'Amazonbot', 'NovaAct',
  'meta-externalagent', 'meta-externalfetcher', 'meta-webindexer', 'FacebookBot',
  'DuckAssistBot', 'MistralAI-User', 'cohere-ai', 'cohere-training-data-crawler',
  'DeepSeekBot', 'xAI-Bot', 'GrokBot', 'YouBot', 'AI2Bot', 'Diffbot',
  'PetalBot', 'PanguBot', 'Timpibot', 'ImagesiftBot', 'omgili', 'Kangaroo Bot',
  'PhindBot', 'Brightbot', 'Firecrawl', 'Manus', 'img2dataset', 'QualifiedBot',
];

// Set the Pages variable AI_BLOCK = off to turn blocking off without editing code.
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const AI_RE = new RegExp(AI_BOTS.map(escape).join('|'), 'i');

export function isAiBot(request) {
  // Cryptographically signed AI agents (Web Bot Auth), e.g. ChatGPT agent.
  if (request.headers.get('signature-agent')) return true;
  const cat = (request.cf && (request.cf.verifiedBotCategory || '')) || '';
  if (/^ai /i.test(cat) || /\bai (crawler|assistant|search)/i.test(cat)) return true;
  return AI_RE.test(request.headers.get('user-agent') || '');
}

export function blockingEnabled(env) {
  return !/^(off|false|0|no)$/i.test(String((env && env.AI_BLOCK) || ''));
}
