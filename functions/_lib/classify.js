// Visitor classification: human vs AI vs other bots.
// Signals: User-Agent, Web Bot Auth headers, Cloudflare bot fields (when the plan
// provides them), network type (datacenter vs ISP), and the browser beacon
// (JavaScript ran, navigator.webdriver, real input events).

// Known AI crawlers, assistants and agents. [pattern, name, operator, purpose]
// purpose: training = collects data to train models; search = builds an AI search index;
// assistant = fetches a page live because a user asked an AI about it; agent = AI browsing on its own.
// Note: "Google-Extended" and "Applebot-Extended" are robots.txt tokens only, not real
// User-Agents: Google and Apple crawl with Googlebot / Applebot and use the data for AI
// only if robots.txt allows those tokens. They show here as search bots.
export const AI_AGENTS = [
  [/GPTBot/i, 'GPTBot', 'OpenAI', 'training'],
  [/OAI-SearchBot/i, 'OAI-SearchBot', 'OpenAI', 'search'],
  [/ChatGPT-User/i, 'ChatGPT-User', 'OpenAI', 'assistant'],
  [/ChatGPT[- ]Agent/i, 'ChatGPT agent', 'OpenAI', 'agent'],
  [/ClaudeBot/i, 'ClaudeBot', 'Anthropic', 'training'],
  [/Claude-SearchBot/i, 'Claude-SearchBot', 'Anthropic', 'search'],
  [/Claude-User/i, 'Claude-User', 'Anthropic', 'assistant'],
  [/Claude-Web|anthropic-ai/i, 'Claude-Web', 'Anthropic', 'training'],
  [/PerplexityBot/i, 'PerplexityBot', 'Perplexity', 'search'],
  [/Perplexity-User/i, 'Perplexity-User', 'Perplexity', 'assistant'],
  [/Google-CloudVertexBot/i, 'Google-CloudVertexBot', 'Google', 'agent'],
  [/Gemini-Deep-Research/i, 'Gemini Deep Research', 'Google', 'assistant'],
  [/Google-NotebookLM|NotebookLM/i, 'NotebookLM', 'Google', 'assistant'],
  [/Bytespider/i, 'Bytespider', 'ByteDance', 'training'],
  [/TikTokSpider/i, 'TikTokSpider', 'ByteDance', 'training'],
  [/CCBot/i, 'CCBot', 'Common Crawl', 'training'],
  [/Amazonbot/i, 'Amazonbot', 'Amazon', 'training'],
  [/NovaAct/i, 'Nova Act', 'Amazon', 'agent'],
  [/meta-externalagent/i, 'Meta-ExternalAgent', 'Meta', 'training'],
  [/meta-externalfetcher/i, 'Meta-ExternalFetcher', 'Meta', 'assistant'],
  [/meta-webindexer/i, 'Meta-WebIndexer', 'Meta', 'search'],
  [/FacebookBot/i, 'FacebookBot', 'Meta', 'training'],
  [/DuckAssistBot/i, 'DuckAssistBot', 'DuckDuckGo', 'assistant'],
  [/MistralAI-User/i, 'MistralAI-User', 'Mistral', 'assistant'],
  [/cohere-training-data-crawler/i, 'Cohere crawler', 'Cohere', 'training'],
  [/cohere-ai/i, 'cohere-ai', 'Cohere', 'assistant'],
  [/DeepSeekBot/i, 'DeepSeekBot', 'DeepSeek', 'training'],
  [/xAI-Bot|GrokBot/i, 'xAI bot', 'xAI', 'training'],
  [/YouBot/i, 'YouBot', 'You.com', 'search'],
  [/AI2Bot/i, 'AI2Bot', 'Allen Institute', 'training'],
  [/Diffbot/i, 'Diffbot', 'Diffbot', 'training'],
  [/Applebot-Extended/i, 'Applebot-Extended', 'Apple', 'training'],
  [/PetalBot/i, 'PetalBot', 'Huawei', 'search'],
  [/PanguBot/i, 'PanguBot', 'Huawei', 'training'],
  [/Timpibot/i, 'Timpibot', 'Timpi', 'training'],
  [/ImagesiftBot/i, 'ImagesiftBot', 'ImageSift', 'training'],
  [/omgili/i, 'Omgilibot', 'Webz.io', 'training'],
  [/Kangaroo Bot/i, 'Kangaroo Bot', 'Kangaroo LLM', 'training'],
  [/PhindBot/i, 'PhindBot', 'Phind', 'search'],
  [/Brightbot/i, 'Brightbot', 'Bright Data', 'training'],
  [/Firecrawl/i, 'Firecrawl', 'Firecrawl', 'agent'],
  [/Manus/i, 'Manus', 'Manus', 'agent'],
];

// Ordinary bots: search engines, link previews, SEO tools, scripts, monitors.
const BOTS = [
  [/Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google|AdsBot-Google|Mediapartners-Google/i, 'Googlebot'],
  [/bingbot|BingPreview|msnbot/i, 'Bingbot'],
  [/Applebot/i, 'Applebot'],
  [/YandexBot|YandexImages|Yandex/i, 'Yandex'],
  [/Baiduspider/i, 'Baidu'],
  [/DuckDuckBot/i, 'DuckDuckBot'],
  [/facebookexternalhit|facebookcatalog/i, 'Facebook preview'],
  [/Twitterbot/i, 'X/Twitter preview'],
  [/LinkedInBot/i, 'LinkedIn preview'],
  [/Slackbot|Slack-ImgProxy/i, 'Slack preview'],
  [/WhatsApp/i, 'WhatsApp preview'],
  [/TelegramBot/i, 'Telegram preview'],
  [/Discordbot/i, 'Discord preview'],
  [/AhrefsBot|SemrushBot|MJ12bot|DotBot|rogerbot|Screaming Frog|SEOkicks|BLEXBot|serpstatbot|DataForSeoBot|Barkrowler/i, 'SEO crawler'],
  [/UptimeRobot|Pingdom|StatusCake|Site24x7|Better Uptime|Cloudflare-Healthchecks/i, 'Uptime monitor'],
  [/curl|Wget|python-requests|python-urllib|httpx|aiohttp|Go-http-client|node-fetch|undici|axios|okhttp|Java\/|libwww|Scrapy|HTTrack|PostmanRuntime|Insomnia/i, 'Script / HTTP library'],
  [/Chrome-Lighthouse|PageSpeed|GTmetrix/i, 'Speed test'],
  [/bot|crawl|spider|slurp|fetch|scan|preview|archiver/i, 'Other bot'],
];

// Headless / automation browser fingerprints in the UA string.
const AUTOMATION_UA = /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|Electron\/|SlimerJS/i;

// Hosting / cloud networks. A normal browser UA coming from one of these usually means
// an automated browser (often an AI agent), not a person at home or in an office.
const DATACENTER = /amazon|aws|google cloud|google llc|microsoft|azure|digitalocean|ovh|hetzner|linode|akamai|oracle|alibaba|tencent|vultr|choopa|contabo|scaleway|leaseweb|m247|datacamp|hostinger|ionos|cloudflare|fastly|zenlayer|psychz|quadranet|colocrossing/i;

// Sites that send visitors from AI assistants (a human who clicked a link in an AI answer).
export const AI_REFERRERS = /(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|bing\.com\/chat|you\.com|phind\.com|meta\.ai|grok\.com|x\.ai|deepseek\.com|chat\.mistral\.ai|poe\.com)$/i;

const BROWSER = /Mozilla\/5\.0.*(Chrome|Firefox|Safari|Edg|OPR)\//;

export function classifyRequest(request) {
  const ua = request.headers.get('user-agent') || '';
  const cf = request.cf || {};
  const out = { ua_class: 'browser', agent: null, operator: null, purpose: null, dc: 0 };

  // 1) Cryptographically signed AI agents (Web Bot Auth), e.g. ChatGPT agent sends
  //    Signature-Agent: "https://chatgpt.com"
  const sigAgent = request.headers.get('signature-agent');
  if (sigAgent) {
    const host = sigAgent.replace(/["<>]/g, '').replace(/^https?:\/\//, '').split('/')[0];
    out.ua_class = 'ai';
    out.agent = host === 'chatgpt.com' ? 'ChatGPT agent' : 'Signed agent (' + host.slice(0, 60) + ')';
    out.operator = host === 'chatgpt.com' ? 'OpenAI' : host.slice(0, 60);
    out.purpose = 'agent';
    return out;
  }

  // 2) Known AI user agents
  for (const [re, name, op, purpose] of AI_AGENTS) {
    if (re.test(ua)) { Object.assign(out, { ua_class: 'ai', agent: name, operator: op, purpose }); return out; }
  }

  // 3) Cloudflare verified-bot category (only present on some plans)
  const vcat = cf.verifiedBotCategory || (cf.botManagement && cf.botManagement.verifiedBotCategory) || '';
  if (/ai/i.test(vcat)) {
    Object.assign(out, { ua_class: 'ai', agent: 'Verified AI bot', operator: 'Cloudflare verified', purpose: /search/i.test(vcat) ? 'search' : /assist/i.test(vcat) ? 'assistant' : 'training' });
    return out;
  }

  // 4) Headless / automation
  if (AUTOMATION_UA.test(ua)) { Object.assign(out, { ua_class: 'automated', agent: 'Headless browser' }); return out; }

  // 5) Other bots
  if (!ua || !BROWSER.test(ua) || /bot|crawl|spider|slurp/i.test(ua)) {
    for (const [re, name] of BOTS) {
      if (re.test(ua)) { Object.assign(out, { ua_class: 'bot', agent: name }); return out; }
    }
    if (!ua) { Object.assign(out, { ua_class: 'bot', agent: 'No user agent' }); return out; }
    if (!BROWSER.test(ua)) { Object.assign(out, { ua_class: 'bot', agent: 'Other bot' }); return out; }
  }

  // 6) Browser UA: note whether it comes from a datacenter network
  out.dc = DATACENTER.test(cf.asOrganization || '') ? 1 : 0;
  return out;
}

// Final class for a visit row. Classes:
//   human      - real browser, JavaScript ran, real mouse/touch/scroll/key input
//   ai         - AI crawler, AI assistant fetch, or AI agent
//   bot        - search engine, link preview, SEO tool, script, monitor
//   automated  - browser driven by software (webdriver/headless, or from a datacenter with no human input)
//   unverified - browser UA but no proof of a person yet (no JS ran, or no input before leaving)
export function finalClass(r) {
  if (r.ua_class === 'ai') return 'ai';
  if (r.ua_class === 'bot') return 'bot';
  if (r.ua_class === 'automated' || r.wd) return 'automated';
  if (r.js && r.act) return 'human';
  if (r.dc) return 'automated';
  return 'unverified';
}
